import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Layout from '../components/layout/Layout';
import { db } from '../lib/firebase';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { Flame, Star, Sparkles, Search } from 'lucide-react';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import BookingModal from '../components/poojas/BookingModal';
import { ArrowRight } from 'lucide-react';

const Poojas = () => {
    const { t } = useTranslation();
    const [poojas, setPoojas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPooja, setSelectedPooja] = useState(null);
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPoojas = async () => {
            try {
                const q = query(collection(db, "pooja_master"), orderBy("name", "asc"));
                const querySnapshot = await getDocs(q);
                const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setPoojas(list);
            } catch (error) {
                console.error("Error fetching poojas:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchPoojas();
    }, []);

    const filteredPoojas = poojas.filter(pooja =>
        pooja.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (pooja.description && pooja.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <Layout>
            <div className="container mx-auto px-4 py-8 min-h-screen">
                <div className="flex flex-col items-center justify-center mb-10 space-y-4">
                    <h1 className="text-4xl font-bold text-primary text-center font-serif">{t('poojas.title')}</h1>
                    <p className="text-text-muted text-center max-w-2xl">
                        {t('poojas.subtitle')}
                    </p>
                </div>

                {/* Search Bar */}
                <div className="max-w-md mx-auto mb-10 relative">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder={t('poojas.search_placeholder')}
                            className="w-full pl-10 pr-4 py-3 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                    </div>
                ) : filteredPoojas.length === 0 ? (
                    <div className="text-center py-16 bg-surface rounded-2xl border border-border/50">
                        <Sparkles className="mx-auto text-primary/30 mb-4" size={48} />
                        <h3 className="text-xl font-medium text-gray-600">{t('poojas.no_results')} "{searchTerm}"</h3>
                        <p className="text-text-muted mt-2">{t('poojas.try_again')}</p>
                        <button
                            onClick={() => setSearchTerm('')}
                            className="mt-4 text-primary font-bold hover:underline"
                        >
                            {t('poojas.view_all')}
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredPoojas.map((pooja) => (
                            <div
                                key={pooja.id}
                                className="group bg-surface rounded-2xl p-6 shadow-sm border border-border/50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden"
                            >
                                {/* Decorative Icon Background */}
                                <div className="absolute -right-6 -bottom-6 text-primary/5 group-hover:text-primary/10 transition-colors pointer-events-none">
                                    <Flame size={120} />
                                </div>

                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="bg-primary/10 p-3 rounded-full text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                            <Flame size={24} />
                                        </div>
                                        <span className="bg-accent/20 text-primary-dark font-bold px-3 py-1 rounded-full text-sm">
                                            ₹{pooja.rate}
                                        </span>
                                    </div>

                                    <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-primary transition-colors">
                                        {pooja.name}
                                    </h3>

                                    <p className="text-text-muted text-sm line-clamp-3 mb-4 min-h-[60px]">
                                        {pooja.description || "A special offering to the deity for blessings and prosperity."}
                                    </p>

                                    <div className="pt-4 border-t border-gray-100">
                                        <button
                                            onClick={() => {
                                                if (!currentUser) {
                                                    navigate('/login');
                                                } else {
                                                    setSelectedPooja(pooja);
                                                }
                                            }}
                                            className="text-sm font-bold text-primary flex items-center hover:gap-2 transition-all"
                                        >
                                            Book Now <ArrowRight size={16} className="ml-1" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {selectedPooja && (
                    <BookingModal
                        pooja={selectedPooja}
                        onClose={() => setSelectedPooja(null)}
                    />
                )}
            </div>
        </Layout>
    );
};

export default Poojas;
