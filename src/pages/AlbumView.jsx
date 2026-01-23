import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { db } from '../lib/firebase';
import { collection, getDocs, query, orderBy, where, doc, getDoc } from 'firebase/firestore';
import { ArrowLeft, X, ChevronLeft, ChevronRight } from 'lucide-react';

const AlbumView = () => {
    const { t } = useTranslation();
    const { albumId } = useParams();
    const [images, setImages] = useState([]);
    const [album, setAlbum] = useState(null);
    const [loading, setLoading] = useState(true);
    const [lightboxIndex, setLightboxIndex] = useState(-1);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                // Fetch Album Details
                const albumDoc = await getDoc(doc(db, "albums", albumId));
                if (albumDoc.exists()) {
                    setAlbum({ id: albumDoc.id, ...albumDoc.data() });
                }

                // Fetch Images
                const q = query(
                    collection(db, "gallery_images"),
                    where("albumId", "==", albumId),
                    orderBy("timestamp", "desc")
                );
                const querySnapshot = await getDocs(q);
                const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setImages(list);
            } catch (error) {
                console.error("Error fetching album data:", error);
            } finally {
                setLoading(false);
            }
        };

        if (albumId) fetchData();
    }, [albumId]);

    const openLightbox = (index) => setLightboxIndex(index);
    const closeLightbox = () => setLightboxIndex(-1);
    const nextImage = (e) => {
        e.stopPropagation();
        setLightboxIndex((prev) => (prev + 1) % images.length);
    };
    const prevImage = (e) => {
        e.stopPropagation();
        setLightboxIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    // Keyboard navigation for lightbox
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (lightboxIndex === -1) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') setLightboxIndex((prev) => (prev + 1) % images.length);
            if (e.key === 'ArrowLeft') setLightboxIndex((prev) => (prev - 1 + images.length) % images.length);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [lightboxIndex, images.length]);

    return (
        <Layout>
            <div className="container mx-auto px-4 py-8">
                <Link to="/gallery" className="inline-flex items-center text-primary hover:underline mb-6 font-medium">
                    <ArrowLeft size={18} className="mr-1" /> {t('gallery.back_to_albums')}
                </Link>

                {loading ? (
                    <div className="flex justify-center py-20">Loading...</div>
                ) : (
                    <>
                        {album && (
                            <div className="mb-8 border-b border-gray-200 pb-6 text-center">
                                <h1 className="text-3xl font-bold text-gray-900 mb-2">{album.title}</h1>
                                {album.description && <p className="text-text-muted max-w-2xl mx-auto">{album.description}</p>}
                            </div>
                        )}

                        <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
                            {images.map((img, index) => (
                                <div
                                    key={img.id}
                                    className="break-inside-avoid rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity shadow-sm"
                                    onClick={() => openLightbox(index)}
                                >
                                    <img
                                        src={img.url}
                                        alt={`Gallery item ${index + 1}`}
                                        className="w-full h-auto transform hover:scale-105 transition-transform duration-500"
                                        loading="lazy"
                                    />
                                </div>
                            ))}
                        </div>

                        {images.length === 0 && (
                            <div className="text-center py-20 text-gray-500 italic">
                                {t('gallery.no_images')}
                            </div>
                        )}
                    </>
                )}

                {/* Lightbox */}
                {lightboxIndex >= 0 && (
                    <div
                        className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm"
                        onClick={closeLightbox}
                    >
                        <button
                            className="absolute top-4 right-4 text-white/70 hover:text-white p-2"
                            onClick={closeLightbox}
                        >
                            <X size={32} />
                        </button>

                        <button
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white p-2 hidden md:block"
                            onClick={prevImage}
                        >
                            <ChevronLeft size={48} />
                        </button>

                        <img
                            src={images[lightboxIndex].url}
                            alt="Full screen"
                            className="max-h-[90vh] max-w-[90vw] object-contain shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        />

                        <button
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white p-2 hidden md:block"
                            onClick={nextImage}
                        >
                            <ChevronRight size={48} />
                        </button>

                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/60 text-sm">
                            {lightboxIndex + 1} / {images.length}
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default AlbumView;
