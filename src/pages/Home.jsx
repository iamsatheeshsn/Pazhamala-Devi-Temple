import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import { Link } from 'react-router-dom';
import HeroSlider from '../components/home/HeroSlider';
import { db } from '../lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';

const Home = () => {
    const { t } = useTranslation();
    const [slides, setSlides] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSlides = async () => {
            try {
                const q = query(collection(db, "slider_images"), orderBy("timestamp", "desc"));
                const querySnapshot = await getDocs(q);
                const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setSlides(list);
            } catch (error) {
                console.error("Error fetching slides:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchSlides();
    }, []);
    return (
        <Layout>
            {loading ? (
                <div className="h-[500px] flex items-center justify-center">Loading...</div>
            ) : slides.length > 0 ? (
                <HeroSlider slides={slides} />
            ) : (
                <div className="flex flex-col items-center justify-center text-center py-20 space-y-6">
                    <h1 className="text-4xl md:text-6xl font-bold text-primary animate-in fade-in slide-in-from-bottom-4 duration-700">
                        {t('home.welcome_title')}
                    </h1>
                    <p className="text-lg text-text-muted max-w-2xl animate-in fade-in slide-in-from-bottom-5 duration-700 delay-200">
                        {t('home.welcome_desc')}
                    </p>
                    <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300">
                        <Link to="/events">
                            <Button>{t('home.view_events')}</Button>
                        </Link>
                        <Link to="/login">
                            <Button variant="outline">{t('home.admin_login')}</Button>
                        </Link>
                    </div>
                </div>
            )}

            <div className="container mx-auto px-4 py-16">
                <h2 className="text-3xl font-bold mb-10 text-center text-primary">{t('home.highlights')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Placeholders for highlights/images */}
                    <div className="bg-surface p-8 rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-all hover:-translate-y-1">
                        <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
                            <span className="text-2xl">🕉️</span>
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-gray-800">{t('home.daily_pooja')}</h3>
                        <p className="text-text-muted leading-relaxed">{t('home.daily_pooja_desc')}</p>
                    </div>
                    <div className="bg-surface p-8 rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-all hover:-translate-y-1">
                        <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
                            <span className="text-2xl">🎉</span>
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-gray-800">{t('home.festivals')}</h3>
                        <p className="text-text-muted leading-relaxed">{t('home.festivals_desc')}</p>
                    </div>
                    <div className="bg-surface p-8 rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-all hover:-translate-y-1">
                        <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
                            <span className="text-2xl">🍲</span>
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-gray-800">{t('home.annadanam')}</h3>
                        <p className="text-text-muted leading-relaxed">{t('home.annadanam_desc')}</p>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Home;
