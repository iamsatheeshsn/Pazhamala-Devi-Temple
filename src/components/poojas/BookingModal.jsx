import React, { useState } from 'react';
import { db } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import Input from '../ui/Input';

const BookingModal = ({ pooja, onClose }) => {
    const { currentUser } = useAuth();
    const { t } = useTranslation();
    const [date, setDate] = useState('');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!currentUser) {
            toast.error("Please login to book a pooja");
            return;
        }

        try {
            setLoading(true);
            await addDoc(collection(db, "bookings"), {
                userId: currentUser.uid,
                userEmail: currentUser.email, // Optional, for easy admin view
                poojaId: pooja.id,
                poojaName: pooja.name,
                amount: pooja.rate,
                date: date, // The date they want the pooja performed
                notes: notes,
                status: 'pending', // pending, completed, rejected
                createdAt: serverTimestamp()
            });

            toast.success("Booking request submitted successfully!");
            onClose();
        } catch (error) {
            console.error("Error creating booking:", error);
            toast.error("Failed to submit booking.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-primary/5">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">Book Pooja</h3>
                        <p className="text-sm text-primary font-medium">{pooja.name} - ₹{pooja.rate}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors text-gray-500">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-700">
                        Payment will be collected at the temple counter or via UPI on arrival.
                    </div>

                    <Input
                        label="Preferred Date"
                        type="date"
                        required
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Additional Notes (Names, Nakshatra, etc.)
                        </label>
                        <textarea
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all min-h-[100px]"
                            placeholder="e.g. John Doe (Bharani), Jane Doe (Karthika)"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </div>

                    <div className="pt-2 flex gap-3">
                        <Button type="button" variant="outline" className="w-full" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? "Booking..." : "Confirm Booking"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BookingModal;
