import React, { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import { Link } from 'react-router-dom';
import HeroSlider from '../components/home/HeroSlider';
import { db } from '../lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';

const Home = () => {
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
                        Welcome to Pazhamala Devi Temple
                    </h1>
                    <p className="text-lg text-text-muted max-w-2xl animate-in fade-in slide-in-from-bottom-5 duration-700 delay-200">
                        A place of peace, devotion, and spirituality. Join us in our daily prayers and upcoming events.
                    </p>
                    <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300">
                        <Link to="/events">
                            <Button>View Upcoming Events</Button>
                        </Link>
                        <Link to="/login">
                            <Button variant="outline">Admin Login</Button>
                        </Link>
                    </div>
                </div>
            )}

            <div className="mt-16">
                <h2 className="text-2xl font-bold mb-6 text-center text-primary">Temple Highlights</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Placeholders for highlights/images */}
                    <div className="bg-surface p-6 rounded-lg shadow-md border border-border">
                        <h3 className="text-xl font-bold mb-2">Daily Pooja</h3>
                        <p className="text-text-muted">Join us for the morning and evening aarti.</p>
                    </div>
                    <div className="bg-surface p-6 rounded-lg shadow-md border border-border">
                        <h3 className="text-xl font-bold mb-2">Festivals</h3>
                        <p className="text-text-muted">Celebrate major festivals with the community.</p>
                    </div>
                    <div className="bg-surface p-6 rounded-lg shadow-md border border-border">
                        <h3 className="text-xl font-bold mb-2">Annadanam</h3>
                        <p className="text-text-muted">Participate in our community feeding programs.</p>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Home;
