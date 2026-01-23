import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Card from '../components/ui/Card';
import { db } from '../lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { Image as ImageIcon } from 'lucide-react';

const Gallery = () => {
    const { t } = useTranslation();
    const [albums, setAlbums] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAlbums = async () => {
            try {
                setLoading(true);
                const q = query(collection(db, "albums"), orderBy("timestamp", "desc"));
                const querySnapshot = await getDocs(q);
                const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setAlbums(list);
            } catch (error) {
                console.error("Error fetching albums:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchAlbums();
    }, []);

    return (
        <Layout>
            <div className="container mx-auto px-4 py-8">
                <div className="flex flex-col items-center justify-center mb-10 space-y-4">
                    <h1 className="text-3xl md:text-5xl font-bold text-primary text-center">{t('gallery.title')}</h1>
                    <p className="text-text-muted text-center max-w-2xl">
                        {t('gallery.subtitle')}
                    </p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">Loading...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {albums.map(album => (
                            <Link key={album.id} to={`/gallery/${album.id}`}>
                                <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 overflow-hidden h-full">
                                    <div className="aspect-video bg-gray-200 relative overflow-hidden">
                                        {album.coverPhotoURL ? (
                                            <img
                                                src={album.coverPhotoURL}
                                                alt={album.title}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                <ImageIcon size={48} />
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-black/25 group-hover:bg-black/10 transition-colors" />
                                    </div>
                                    <div className="p-4">
                                        <h3 className="text-xl font-bold text-gray-800 group-hover:text-primary transition-colors mb-1">
                                            {album.title}
                                        </h3>
                                        {album.description && (
                                            <p className="text-sm text-text-muted line-clamp-2">
                                                {album.description}
                                            </p>
                                        )}
                                        <p className="text-xs text-text-muted mt-2">
                                            {new Date(album.timestamp?.seconds * 1000).toLocaleDateString()}
                                        </p>
                                    </div>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}

                {!loading && albums.length === 0 && (
                    <div className="text-center py-20 text-gray-500">
                        {t('gallery.no_albums')}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default Gallery;
