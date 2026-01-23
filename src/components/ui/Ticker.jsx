import React, { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { Bell } from 'lucide-react';

const Ticker = ({ onVisibilityChange }) => {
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
                if (onVisibilityChange) {
                    onVisibilityChange(list.length > 0);
                }
            } catch (error) {
                console.error("Error fetching ticker:", error);
                if (onVisibilityChange) {
                    onVisibilityChange(false);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchNotifications();
    }, [onVisibilityChange]);

    if (loading || notifications.length === 0) return null;

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-accent text-primary py-1 overflow-hidden shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-50 border-t border-primary/10 h-8 flex items-center">
            <div className="container mx-auto px-4 flex items-center h-full">
                <div className="flex-shrink-0 bg-accent z-10 pr-2 flex items-center font-bold text-xs uppercase tracking-wider h-full">
                    <Bell size={14} className="mr-1 animate-pulse" />
                    Updates:
                </div>
                <div className="overflow-hidden relative flex-1 h-full flex items-center">
                    <div className="animate-marquee whitespace-nowrap flex items-center">
                        {notifications.map((note, index) => (
                            <span key={note.id} className="mx-8 text-xs font-medium inline-flex items-center">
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
