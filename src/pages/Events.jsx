import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Layout from '../components/layout/Layout';
import { db } from '../lib/firebase';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { Calendar, MapPin, Clock, List, Grid } from 'lucide-react';
import TempleCalendar from '../components/events/TempleCalendar';

const Events = () => {
    const { t } = useTranslation();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('list'); // 'list' or 'calendar'

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const q = query(collection(db, "events"), orderBy("date", "asc"));
                const querySnapshot = await getDocs(q);
                const eventList = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                // Filter out past events? Optional. For now show all.
                setEvents(eventList);
            } catch (error) {
                console.error("Error fetching events: ", error);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, []);

    return (
        <Layout>
            <div className="container mx-auto px-4 py-12 min-h-screen">
                <div className="flex flex-col items-center justify-center mb-12 space-y-4">
                    <h1 className="text-4xl font-bold text-primary text-center font-serif">{t('events.title')}</h1>
                    <p className="text-text-muted text-center max-w-2xl">
                        {t('events.subtitle')}
                    </p>
                </div>

                {/* View Toggle */}
                <div className="flex justify-center mb-8">
                    <div className="bg-white p-1 rounded-lg border border-border shadow-sm inline-flex">
                        <button
                            onClick={() => setView('list')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${view === 'list'
                                ? 'bg-primary text-white shadow-sm'
                                : 'text-gray-600 hover:text-primary hover:bg-gray-50'
                                }`}
                        >
                            <List size={16} />
                            {t('events.view_list')}
                        </button>
                        <button
                            onClick={() => setView('calendar')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${view === 'calendar'
                                ? 'bg-primary text-white shadow-sm'
                                : 'text-gray-600 hover:text-primary hover:bg-gray-50'
                                }`}
                        >
                            <Grid size={16} />
                            {t('events.view_calendar')}
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                    </div>
                ) : view === 'calendar' ? (
                    <TempleCalendar events={events} />
                ) : events.length === 0 ? (
                    <div className="text-center py-20 bg-surface rounded-2xl border border-border/50">
                        <Calendar className="mx-auto text-primary/30 mb-4" size={48} />
                        <h3 className="text-xl font-medium text-gray-600">{t('events.no_events')}</h3>
                        <p className="text-text-muted mt-2">{t('events.check_back')}</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {events.map(event => (
                            <div key={event.id} className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-border/50 overflow-hidden flex flex-col h-full hover:-translate-y-1">
                                {/* Image Section */}
                                <div className="relative h-48 bg-gray-100 overflow-hidden">
                                    {event.photoURL ? (
                                        <img
                                            src={event.photoURL}
                                            alt={event.title}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" // Zoom effect
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary/20">
                                            <Calendar size={64} />
                                        </div>
                                    )}
                                    {/* Date Badge */}
                                    <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm text-center px-3 py-2 rounded-xl shadow-lg border border-primary/10 min-w-[60px]">
                                        <span className="block text-2xl font-bold text-primary leading-none">
                                            {new Date(event.date).toLocaleDateString(undefined, { day: 'numeric' })}
                                        </span>
                                        <span className="block text-xs font-bold text-gray-500 uppercase tracking-widest">
                                            {new Date(event.date).toLocaleDateString(undefined, { month: 'short' })}
                                        </span>
                                    </div>
                                </div>

                                {/* Content Section */}
                                <div className="p-6 flex-1 flex flex-col">
                                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-primary transition-colors line-clamp-2">
                                        {event.title}
                                    </h3>

                                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                                        <span className="flex items-center gap-1">
                                            <Clock size={14} />
                                            {new Date(event.date).toLocaleDateString(undefined, { weekday: 'long' })}
                                        </span>
                                        {/* Placeholder for location if added later */}
                                        <span className="flex items-center gap-1">
                                            <MapPin size={14} />
                                            Temple Premises
                                        </span>
                                    </div>

                                    <p className="text-gray-600 text-sm leading-relaxed line-clamp-3 mb-4 flex-1">
                                        {event.description}
                                    </p>

                                    {/* <button className="mt-auto w-full py-2 rounded-lg bg-primary/5 text-primary text-sm font-bold hover:bg-primary hover:text-white transition-colors">
                                        View Details
                                    </button> */}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default Events;
