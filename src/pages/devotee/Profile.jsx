import React, { useState, useEffect } from 'react';
import DevoteeLayout from '../../components/layout/DevoteeLayout';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import toast from 'react-hot-toast';

const Profile = () => {
    const { currentUser } = useAuth();
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState(''); // Added address field
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchUserData = async () => {
            if (currentUser) {
                try {
                    const userDoc = await getDoc(doc(db, "users", currentUser.uid));
                    if (userDoc.exists()) {
                        const data = userDoc.data();
                        setName(data.name || '');
                        setPhone(data.phone || '');
                        setAddress(data.address || '');
                    }
                } catch (error) {
                    console.error("Error fetching usage data:", error);
                    toast.error("Failed to load profile data.");
                } finally {
                    setLoading(false);
                }
            }
        };

        fetchUserData();
    }, [currentUser]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const userRef = doc(db, "users", currentUser.uid);
            await updateDoc(userRef, {
                name,
                phone,
                address
            });
            toast.success("Profile updated successfully!");
        } catch (error) {
            console.error("Error updating profile:", error);
            toast.error("Failed to update profile.");
        } finally {
            setSaving(false);
        }
    };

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
                            My Profile
                        </h1>
                        <p className="text-lg text-gray-600 max-w-2xl">
                            Manage your personal information and preferences.
                        </p>
                    </div>
                </div>

                {/* Content Container */}
                <div className="max-w-3xl mx-auto px-4 -mt-8 relative z-20">
                    <Card className="p-8 shadow-xl shadow-gray-200/50 border border-gray-100 bg-white rounded-3xl">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500 mb-4"></div>
                                <p>Loading profile...</p>
                            </div>
                        ) : (
                            <form onSubmit={handleUpdate} className="space-y-8">
                                <div className="space-y-6">
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Email Address</label>
                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-900 font-medium">{currentUser?.email}</span>
                                            <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded">Read-only</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <Input
                                            label="Full Name"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required
                                            className="bg-white"
                                        />

                                        <Input
                                            label="Phone Number"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            required
                                            className="bg-white"
                                        />
                                    </div>

                                    {/* Textarea for Address */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                        <textarea
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all min-h-[120px] resize-y"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            placeholder="Enter your full address..."
                                        />
                                    </div>
                                </div>

                                <div className="pt-4 flex justify-end">
                                    <Button type="submit" disabled={saving} className="w-full md:w-auto px-8 py-3 rounded-xl shadow-lg shadow-primary/20">
                                        {saving ? "Saving Changes..." : "Update Profile"}
                                    </Button>
                                </div>
                            </form>
                        )}
                    </Card>
                </div>
            </div>
        </DevoteeLayout>
    );
};

export default Profile;
