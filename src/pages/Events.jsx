import React, { useEffect, useState } from 'react';
import Layout from '../components/layout/Layout';
import Card from '../components/ui/Card';
import { db } from '../lib/firebase';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { Calendar } from 'lucide-react';

const Events = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const q = query(collection(db, "events"), orderBy("date", "asc"));
                const querySnapshot = await getDocs(q);
                const eventList = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setEvents(eventList);
            } catch (error) {
                console.error("Error fetching events: ", error);
                // Fallback for demo if DB is empty or fails
                setEvents([
                    { id: 1, title: 'Temple Festival', date: '2023-11-20', description: 'Annual temple festival celebrations.' },
                    { id: 2, title: 'Special Pooja', date: '2023-11-25', description: 'Special pooja for abundance and prosperity.' }
                ]);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, []);

    return (
        <Layout>
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-primary mb-8 text-center">Upcoming Events</h1>

                {loading ? (
                    <div className="text-center py-10">Loading events...</div>
                ) : events.length === 0 ? (
                    <div className="text-center py-10 text-text-muted">No upcoming events scheduled.</div>
                ) : (
                    <div className="grid gap-6">
                        {events.map(event => (
                            <Card key={event.id} className="flex flex-col md:flex-row gap-4 hover:shadow-lg transition-shadow">
                                <div className="bg-primary/10 p-4 rounded-lg flex flex-col items-center justify-center min-w-[100px] text-primary">
                                    <Calendar size={24} className="mb-2" />
                                    <span className="font-bold">{new Date(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                    <span className="text-sm">{new Date(event.date).getFullYear()}</span>
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-xl font-bold mb-2">{event.title}</h3>
                                    <p className="text-text-muted">{event.description}</p>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default Events;
