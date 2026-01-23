import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import toast from 'react-hot-toast';
import { db } from '../../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

const DevoteeLogin = () => {
    const { t } = useTranslation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            setError('');
            setLoading(true);
            const userCredential = await login(email, password);
            const user = userCredential.user;

            // Check if user role is devotee (optional, but good for separation)
            // Ideally we check if doc exists in users collection
            const userDoc = await getDoc(doc(db, "users", user.uid));

            if (userDoc.exists()) {
                const userData = userDoc.data();
                if (userData.role === 'admin') {
                    navigate('/admin/dashboard');
                } else {
                    toast.success("Welcome back, " + userData.name);
                    navigate('/devotee/dashboard');
                }
            } else {
                // Legacy Admin Support: No user doc means it's an old admin account
                navigate('/admin/dashboard');
            }

        } catch (err) {
            console.error(err);
            toast.error("Failed to log in. Please check your credentials.");
            setError("Failed to log in. Please check your credentials.");
        }
        setLoading(false);
    }

    return (
        <Layout>
            <div className="flex items-center justify-center min-h-[60vh] py-10">
                <Card className="w-full max-w-md">
                    <h2 className="text-2xl font-bold text-center mb-2 text-primary">Devotee Login</h2>
                    <p className="text-center text-gray-500 mb-6">Access your bookings and profile</p>

                    {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <Input
                            label="Email Address"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <Input
                            label="Password"
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <Button disabled={loading} type="submit" className="mt-2">
                            {loading ? "Signing In..." : "Sign In"}
                        </Button>
                    </form>

                    <div className="mt-4 text-center text-sm">
                        Don't have an account? <Link to="/signup" className="text-primary hover:underline font-medium">Sign Up</Link>
                    </div>

                    <div className="mt-2 text-center text-xs text-gray-400">
                        <Link to="/admin/login" className="hover:text-gray-600">Admin Login</Link>
                    </div>
                </Card>
            </div>
        </Layout>
    );
};

export default DevoteeLogin;
