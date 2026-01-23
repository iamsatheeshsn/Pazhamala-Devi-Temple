import React, { useEffect, useState } from 'react';
import DevoteeLayout from '../../components/layout/DevoteeLayout';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Calendar, User, Clock, Sunrise, Sunset, CloudSun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getPanchangamData } from '../../utils/panchangam';

const DevoteeDashboard = () => {
    const { currentUser } = useAuth();
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUserData = async () => {
            if (currentUser) {
                try {
                    const userDoc = await getDoc(doc(db, "users", currentUser.uid));
                    let data = {};
                    if (userDoc.exists()) {
                        data = userDoc.data();
                    }

                    // Fetch latest booking separately since we are not storing it in user doc yet
                    const { collection, query, where, orderBy, limit, getDocs } = await import('firebase/firestore');
                    const q = query(
                        collection(db, "bookings"),
                        where("userId", "==", currentUser.uid)
                        // Removed orderBy to avoid index issue here too, will sort manual if needed but limit 1 is tricky without sort.
                        // Actually, without index we can't efficiently get "latest".
                        // So let's fetch all (usually small number) and pick latest.
                    );
                    const bookingSnap = await getDocs(q);
                    if (!bookingSnap.empty) {
                        const bookings = bookingSnap.docs.map(d => d.data());
                        bookings.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
                        data.lastBooking = bookings[0];
                    }

                    setUserData(data);
                } catch (error) {
                    console.error("Error fetching user data:", error);
                } finally {
                    setLoading(false);
                }
            }
        };

        fetchUserData();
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
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                            <div className="flex-1 min-w-0">
                                <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900 tracking-tight mb-2 font-serif capitalize">
                                    Namaste, <span className="text-primary-dark">{userData?.name?.toLowerCase() || currentUser?.email?.split('@')[0]}</span>! <span className="inline-block animate-pulse">🙏</span>
                                </h1>
                                <p className="text-lg text-gray-600 max-w-2xl">
                                    May the blessings of Pazhamala Devi be with you. Welcome to your spiritual sanctuary.
                                </p>
                            </div>
                            <div className="flex-shrink-0 bg-white/60 backdrop-blur-sm px-6 py-4 rounded-2xl border border-orange-200 shadow-sm min-w-[300px]">
                                <p className="text-sm font-semibold text-orange-800 uppercase tracking-wider mb-3">Today's Panchangam</p>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-sm">
                                        <div className="flex items-center text-gray-700">
                                            <Sunrise size={16} className="text-orange-500 mr-2" />
                                            <span>Sunrise</span>
                                        </div>
                                        <span className="font-medium">{getPanchangamData(new Date()).sunData.sunrise}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <div className="flex items-center text-gray-700">
                                            <CloudSun size={16} className="text-gray-500 mr-2" />
                                            <span>Rahu Kalam</span>
                                        </div>
                                        <span className="font-medium text-red-600">
                                            {getPanchangamData(new Date()).rahuKalam.start} - {getPanchangamData(new Date()).rahuKalam.end}
                                        </span>
                                    </div>
                                    <div className="pt-2 border-t border-orange-200/50 mt-2">
                                        <Link to="/devotee/calendar" className="text-xs font-semibold text-orange-700 hover:text-orange-800 flex items-center justify-center">
                                            View Full Calendar &rarr;
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Dashboard Grid */}
                <div className="max-w-7xl mx-auto px-8 -mt-8 relative z-20">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Book Pooja Card */}
                        <div className="group bg-white rounded-2xl p-8 shadow-lg shadow-gray-200/50 border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                            <div className="flex justify-between items-start mb-6">
                                <div className="p-4 bg-orange-50 group-hover:bg-orange-100 text-orange-600 rounded-2xl transition-colors">
                                    <Calendar size={32} strokeWidth={1.5} />
                                </div>
                                <span className="bg-gray-50 text-gray-500 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">Services</span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2 font-serif">Book a Pooja</h3>
                            <p className="text-gray-500 mb-8 min-h-[48px]">Perform sacred rituals and offerings from the comfort of your home or schedule a visit.</p>
                            <Link to="/poojas" className="inline-flex items-center gap-2 text-white bg-orange-600 hover:bg-orange-700 px-6 py-3 rounded-xl font-medium transition-all w-full justify-center shadow-lg shadow-orange-600/20">
                                Browse Poojas &rarr;
                            </Link>
                        </div>

                        {/* Recent Activity Card */}
                        <div className="group bg-white rounded-2xl p-8 shadow-lg shadow-gray-200/50 border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                            <div className="flex justify-between items-start mb-6">
                                <div className="p-4 bg-blue-50 group-hover:bg-blue-100 text-blue-600 rounded-2xl transition-colors">
                                    <Clock size={32} strokeWidth={1.5} />
                                </div>
                                <span className="bg-gray-50 text-gray-500 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">History</span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2 font-serif">Recent Activity</h3>

                            <div className="mb-8 min-h-[48px]">
                                {userData?.lastBooking ? (
                                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                                        <p className="font-semibold text-gray-900 text-sm truncate">{userData.lastBooking.poojaName}</p>
                                        <p className="text-xs text-gray-500 mt-1 flex items-center">
                                            <span className="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
                                            {new Date(userData.lastBooking.date).toLocaleDateString(undefined, { dateStyle: 'long' })}
                                        </p>
                                    </div>
                                ) : (
                                    <p className="text-gray-500 py-2">You haven't made any bookings yet.</p>
                                )}
                            </div>

                            <Link to="/devotee/bookings" className="inline-flex items-center gap-2 text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 px-6 py-3 rounded-xl font-medium transition-all w-full justify-center">
                                View History
                            </Link>
                        </div>

                        {/* Profile Card */}
                        <div className="group bg-white rounded-2xl p-8 shadow-lg shadow-gray-200/50 border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                            <div className="flex justify-between items-start mb-6">
                                <div className="p-4 bg-purple-50 group-hover:bg-purple-100 text-purple-600 rounded-2xl transition-colors">
                                    <User size={32} strokeWidth={1.5} />
                                </div>
                                <span className="bg-gray-50 text-gray-500 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">Account</span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2 font-serif">My Profile</h3>
                            <p className="text-gray-500 mb-8 min-h-[48px]">Manage your personal details, contact information, and preferences.</p>
                            <Link to="/devotee/profile" className="inline-flex items-center gap-2 text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 px-6 py-3 rounded-xl font-medium transition-all w-full justify-center">
                                Edit Profile
                            </Link>
                        </div>
                    </div>

                    {/* Additional Section (e.g., Quick Stats or Message) */}
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gradient-to-br from-indigo-900 to-indigo-800 rounded-2xl p-8 text-white relative overflow-hidden shadow-xl">
                            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                            <h3 className="text-2xl font-bold font-serif mb-4 relative z-10">Upcoming Festivals</h3>
                            <div className="space-y-4 relative z-10">
                                <div className="flex items-center gap-4 bg-white/10 p-3 rounded-xl backdrop-blur-sm border border-white/10">
                                    <div className="text-center bg-white/20 p-2 rounded-lg min-w-[60px]">
                                        <span className="block text-xs uppercase opacity-75">Oct</span>
                                        <span className="block text-xl font-bold">12</span>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold">Navaratri Begins</h4>
                                        <p className="text-xs text-indigo-200">Special Pooja at 6:00 AM</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm flex flex-col justify-center items-center text-center">
                            <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-4">
                                <span className="text-2xl">📞</span>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Need Assistance?</h3>
                            <p className="text-gray-500 text-sm mb-4">Contact the temple office for special arrangements or queries.</p>
                            <a href="tel:+919876543210" className="text-green-600 font-semibold hover:underline">
                                +91 98765 43210
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </DevoteeLayout>
    );
};

export default DevoteeDashboard;
