import React, { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { collection, query, orderBy, getDocs, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { Calendar, CheckCircle, XCircle, Trash2, Search, Clock, User, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { showDeleteConfirm } from '../../utils/alert';

const BookingManagement = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, pending, completed, rejected

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const q = query(collection(db, "bookings"), orderBy("createdAt", "desc"));
            const querySnapshot = await getDocs(q);
            const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setBookings(list);
        } catch (error) {
            console.error("Error fetching bookings:", error);
            toast.error("Failed to load bookings");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            await updateDoc(doc(db, "bookings", id), {
                status: newStatus
            });
            toast.success(`Booking marked as ${newStatus}`);
            fetchBookings();
        } catch (error) {
            console.error("Error updating status:", error);
            toast.error("Failed to update status");
        }
    };

    const handleDelete = async (id) => {
        const isConfirmed = await showDeleteConfirm("Delete this booking record?");
        if (!isConfirmed) return;

        try {
            await deleteDoc(doc(db, "bookings", id));
            toast.success("Booking deleted");
            fetchBookings();
        } catch (error) {
            console.error("Error deleting booking:", error);
            toast.error("Failed to delete booking");
        }
    };

    const filteredBookings = bookings.filter(booking => {
        if (filter === 'all') return true;
        return booking.status === filter;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h2 className="text-2xl font-bold text-gray-800">Pooja Bookings</h2>

                <div className="flex gap-2 bg-white p-1 rounded-lg border border-gray-200">
                    {['all', 'pending', 'completed', 'rejected'].map(status => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${filter === status
                                    ? 'bg-primary text-white'
                                    : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            ) : filteredBookings.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 p-10 text-center text-gray-500">
                    <FileText className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                    <p className="text-lg font-medium">No bookings found</p>
                    <p className="text-sm">No bookings match the selected filter.</p>
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 font-semibold text-gray-700">Date & Pooja</th>
                                    <th className="px-6 py-4 font-semibold text-gray-700">Devotee Details</th>
                                    <th className="px-6 py-4 font-semibold text-gray-700">Notes</th>
                                    <th className="px-6 py-4 font-semibold text-gray-700">Status</th>
                                    <th className="px-6 py-4 font-semibold text-gray-700 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredBookings.map((booking) => (
                                    <tr key={booking.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-900">{booking.poojaName}</div>
                                            <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
                                                <Calendar size={12} />
                                                {booking.date ? new Date(booking.date).toLocaleDateString() : "N/A"}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-0.5">
                                                <Clock size={12} />
                                                Ordered: {booking.createdAt ? new Date(booking.createdAt.seconds * 1000).toLocaleDateString() : "N/A"}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-1.5">
                                                <User size={14} className="text-gray-400" />
                                                <span className="text-gray-700">{booking.userEmail || "Unknown"}</span>
                                            </div>
                                            <div className="text-xs text-gray-500 mt-1 pl-5">
                                                ID: {booking.userId?.slice(0, 8)}...
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {booking.notes ? (
                                                <p className="text-gray-600 max-w-xs truncate" title={booking.notes}>
                                                    {booking.notes}
                                                </p>
                                            ) : (
                                                <span className="text-gray-400 italic">No notes</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${booking.status === 'completed' ? 'bg-green-50 text-green-700 border-green-200' :
                                                    booking.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                                                        'bg-yellow-50 text-yellow-700 border-yellow-200'
                                                }`}>
                                                {booking.status ? booking.status.toUpperCase() : 'PENDING'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end items-center gap-2">
                                                {booking.status !== 'completed' && (
                                                    <button
                                                        onClick={() => handleStatusUpdate(booking.id, 'completed')}
                                                        className="p-1.5 text-green-600 hover:bg-green-50 rounded-md transition-colors"
                                                        title="Mark as Completed"
                                                    >
                                                        <CheckCircle size={18} />
                                                    </button>
                                                )}
                                                {booking.status !== 'rejected' && booking.status !== 'completed' && (
                                                    <button
                                                        onClick={() => handleStatusUpdate(booking.id, 'rejected')}
                                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                                        title="Reject"
                                                    >
                                                        <XCircle size={18} />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(booking.id)}
                                                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookingManagement;
