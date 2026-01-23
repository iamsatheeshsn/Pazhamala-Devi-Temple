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
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

const DevoteeSignup = () => {
    const { t } = useTranslation();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { signup } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            setError('');
            setLoading(true);

            // Create Auth User
            const userCredential = await signup(email, password);
            const user = userCredential.user;

            // Create Firestore User Document
            await setDoc(doc(db, "users", user.uid), {
                uid: user.uid,
                name: name,
                email: email,
                phone: phone,
                role: 'devotee',
                createdAt: serverTimestamp()
            });

            toast.success("Account created successfully!");
            navigate('/devotee/dashboard');
        } catch (err) {
            console.error(err);
            toast.error("Failed to create account. " + err.message);
            setError("Failed to create account. " + err.message);
        }
        setLoading(false);
    }

    return (
        <Layout>
            <div className="flex items-center justify-center min-h-[70vh] py-10">
                <Card className="w-full max-w-md">
                    <h2 className="text-2xl font-bold text-center mb-2 text-primary">Create Account</h2>
                    <p className="text-center text-gray-500 mb-6">Join our community as a devotee</p>

                    {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <Input
                            label="Full Name"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                        <Input
                            label="Phone Number"
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                        />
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
                            {loading ? "Creating Account..." : "Sign Up"}
                        </Button>
                    </form>

                    <div className="mt-4 text-center text-sm">
                        Already have an account? <Link to="/login" className="text-primary hover:underline font-medium">Log In</Link>
                    </div>
                </Card>
            </div>
        </Layout>
    );
};

export default DevoteeSignup;
