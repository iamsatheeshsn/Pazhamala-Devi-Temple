import React, { useState, useEffect } from 'react';
import DevoteeLayout from '../../components/layout/DevoteeLayout';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/firebase';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { Calendar, Clock, Receipt } from 'lucide-react';
import { jsPDF } from 'jspdf';
import toast from 'react-hot-toast';

const BookingHistory = () => {
    const { currentUser } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const handleDownloadReceipt = (booking) => {
        try {
            const doc = new jsPDF();

            // -- Header --
            doc.setFontSize(22);
            doc.setTextColor(220, 38, 38); // Primary Red
            doc.text("Pazhamala Devi Temple", 105, 20, { align: "center" });

            doc.setFontSize(10);
            doc.setTextColor(100);
            doc.text("Pazhamala, Kerala, India", 105, 26, { align: "center" });
            doc.text("Email: contact@pazhamaladevi.com | Phone: +91 9876543210", 105, 31, { align: "center" });

            doc.setLineWidth(0.5);
            doc.line(20, 35, 190, 35); // Horizontal Line

            // -- Title --
            doc.setFontSize(16);
            doc.setTextColor(0);
            doc.text("OFFICIAL RECEIPT", 105, 50, { align: "center" });

            // -- Receipt Details --
            doc.setFontSize(12);
            doc.text(`Receipt No: ${booking.id.slice(0, 8).toUpperCase()}`, 20, 70);
            doc.text(`Date: ${new Date().toLocaleDateString()}`, 140, 70);

            // -- Booking Info --
            const startY = 90;
            const lineHeight = 10;

            doc.setFillColor(245, 245, 245);
            doc.rect(20, 80, 170, 60, 'F'); // Light gray background box

            doc.text(`Devotee Name:`, 30, startY);
            doc.setFont("helvetica", "bold");
            doc.text(`${currentUser.displayName || currentUser.email}`, 80, startY);
            doc.setFont("helvetica", "normal");

            doc.text(`Pooja Name:`, 30, startY + lineHeight);
            doc.setFont("helvetica", "bold");
            doc.text(`${booking.poojaName}`, 80, startY + lineHeight);
            doc.setFont("helvetica", "normal");

            doc.text(`Pooja Date:`, 30, startY + lineHeight * 2);
            doc.text(`${booking.date}`, 80, startY + lineHeight * 2);

            doc.text(`Amount Paid:`, 30, startY + lineHeight * 3);
            doc.setFont("helvetica", "bold");
            doc.setTextColor(0, 128, 0); // Green
            doc.text(`₹${booking.amount}/-`, 80, startY + lineHeight * 3);
            doc.setTextColor(0);
            doc.setFont("helvetica", "normal");

            doc.text(`Status:`, 30, startY + lineHeight * 4);
            doc.text(`${booking.status ? booking.status.toUpperCase() : 'PENDING'}`, 80, startY + lineHeight * 4);

            // -- Footer --
            doc.setFontSize(10);
            doc.setTextColor(150);
            doc.text("This is a computer generated receipt.", 105, 160, { align: "center" });
            doc.text("May the blessings of Devi be with you.", 105, 165, { align: "center" });

            // Save
            doc.save(`Receipt_${booking.id}.pdf`);
            toast.success("Receipt downloaded");
        } catch (error) {
            console.error("Receipt generation failed", error);
            toast.error("Failed to generate receipt");
        }
    };

    useEffect(() => {
        const fetchBookings = async () => {
            if (currentUser) {
                try {
                    // Assuming 'bookings' collection has 'userId' field
                    const q = query(
                        collection(db, "bookings"),
                        where("userId", "==", currentUser.uid)
                    );
                    const querySnapshot = await getDocs(q);
                    const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                    // Sort client-side to avoid composite index requirement for now
                    list.sort((a, b) => {
                        const dateA = a.createdAt?.seconds || 0;
                        const dateB = b.createdAt?.seconds || 0;
                        return dateB - dateA;
                    });
                    setBookings(list);
                } catch (error) {
                    console.error("Error fetching booking history:", error);
                    // If index missing, it might error out, so handle gracefully?
                    // For demo, we assume no error or simple fallback
                } finally {
                    setLoading(false);
                }
            }
        };

        fetchBookings();
    }, [currentUser]);

    return (
        <DevoteeLayout>
            <div className="bg-white min-h-screen pb-12">
                {/* Hero Section */}
                <div className="bg-gradient-to-r from-orange-50 to-orange-100 border-b border-orange-200 px-8 py-12 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                        <img src="https://img.icons8.com/color/96/om.png" alt="Om" className="w-64 h-64" />
                    </div>
                    <div className="relative z-10 max-w-7xl mx-auto">
                        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight mb-2 font-serif">
                            My Bookings
                        </h1>
                        <p className="text-lg text-gray-600 max-w-2xl">
                            Track your spiritual journey and offerings.
                        </p>
                    </div>
                </div>

                {/* Content Container */}
                <div className="max-w-7xl mx-auto px-8 -mt-8 relative z-20">
                    <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden min-h-[500px]">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-32 text-gray-500">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mb-4"></div>
                                <p>Loading your booking history...</p>
                            </div>
                        ) : bookings.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-32 text-gray-500">
                                <div className="bg-orange-50 p-6 rounded-full mb-6">
                                    <Receipt size={64} className="text-orange-300" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">No Bookings Found</h3>
                                <p className="text-gray-500 max-w-md text-center mb-8">You haven't made any pooja bookings yet. Start your spiritual journey today.</p>
                                <a href="/poojas" className="px-6 py-3 bg-orange-600 text-white font-medium rounded-xl hover:bg-orange-700 transition-colors shadow-lg shadow-orange-600/20">
                                    Book a Pooja
                                </a>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-100">
                                <div className="bg-gray-50 px-8 py-4 border-b border-gray-200 flex justify-between items-center">
                                    <h3 className="font-semibold text-gray-700">Recent Bookings</h3>
                                    <span className="text-sm text-gray-500">{bookings.length} Total</span>
                                </div>
                                {bookings.map(booking => (
                                    <div key={booking.id} className="p-6 md:p-8 hover:bg-gray-50 transition-colors group">
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-xl font-bold text-gray-900 font-serif">{booking.poojaName || "Pooja Booking"}</h3>
                                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${booking.status === 'completed' ? 'bg-green-50 text-green-700 border-green-200' :
                                                            booking.status === 'pending' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                                                'bg-gray-50 text-gray-700 border-gray-200'
                                                        }`}>
                                                        {booking.status ? booking.status.toUpperCase() : 'CONFIRMED'}
                                                    </span>
                                                </div>

                                                <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                                    <div className="flex items-center gap-1.5 bg-white border border-gray-200 px-3 py-1 rounded-lg">
                                                        <Calendar size={14} className="text-orange-500" />
                                                        <span>Date: <span className="font-medium text-gray-900">{booking.date ? new Date(booking.date).toLocaleDateString(undefined, { dateStyle: 'medium' }) : "N/A"}</span></span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 bg-white border border-gray-200 px-3 py-1 rounded-lg">
                                                        <Clock size={14} className="text-blue-500" />
                                                        <span>Booked: {booking.createdAt ? new Date(booking.createdAt.seconds * 1000).toLocaleDateString() : "N/A"}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col items-end gap-3 min-w-[140px]">
                                                <div className="text-2xl font-bold text-gray-900 font-serif">
                                                    ₹{booking.amount || 0}
                                                </div>
                                                <button
                                                    onClick={() => handleDownloadReceipt(booking)}
                                                    className="flex items-center gap-2 text-sm font-medium text-orange-600 hover:text-orange-700 hover:bg-orange-50 px-4 py-2 rounded-lg transition-all border border-transparent hover:border-orange-100"
                                                >
                                                    <Receipt size={16} />
                                                    Download Receipt
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DevoteeLayout>
    );
};

export default BookingHistory;
