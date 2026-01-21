import React, { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { Bell } from 'lucide-react';

const Ticker = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                // Fetch only active notifications
                // Note: Index might be needed for compound query 'isActive' + 'timestamp'
                // Fallback to client-side filtering if index issues arise initially
                const q = query(collection(db, "ticker_notifications"), where("isActive", "==", true));
                const querySnapshot = await getDocs(q);
                const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                // Sort by timestamp desc (newest first)
                list.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));

                setNotifications(list);
            } catch (error) {
                console.error("Error fetching ticker:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchNotifications();
    }, []);

    if (loading || notifications.length === 0) return null;

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-accent text-primary py-2 overflow-hidden shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-50 border-t border-primary/10">
            <div className="container mx-auto px-4 flex items-center">
                <div className="flex-shrink-0 bg-accent z-10 pr-4 flex items-center font-bold text-sm uppercase tracking-wider">
                    <Bell size={16} className="mr-2 animate-pulse" />
                    Updates:
                </div>
                <div className="overflow-hidden relative flex-1">
                    <div className="animate-marquee whitespace-nowrap flex items-center">
                        {notifications.map((note, index) => (
                            <span key={note.id} className="mx-8 font-medium inline-flex items-center">
                                {note.text}
                                {index < notifications.length - 1 && (
                                    <span className="ml-8 text-primary/40">•</span>
                                )}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Ticker;
