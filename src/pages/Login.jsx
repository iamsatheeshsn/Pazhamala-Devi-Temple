import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';

const Login = () => {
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
            await login(email, password);
            toast.success(t('login.success'));
            navigate('/admin/dashboard');
        } catch (err) {
            console.error(err);
            toast.error(t('login.failure'));
            setError(t('login.failure'));
        }
        setLoading(false);
    }

    return (
        <Layout>
            <div className="flex items-center justify-center min-h-[60vh]">
                <Card className="w-full max-w-md">
                    <h2 className="text-2xl font-bold text-center mb-6 text-primary">{t('login.title')}</h2>
                    {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <Input
                            label={t('login.email_label')}
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <Input
                            label={t('login.password_label')}
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <Button disabled={loading} type="submit" className="mt-2">
                            {loading ? t('login.logging_in') : t('login.submit')}
                        </Button>
                    </form>
                </Card>
            </div>
        </Layout>
    );
};

export default Login;
