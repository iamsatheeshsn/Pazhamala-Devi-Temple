import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { Home, User, History, LogOut, LayoutDashboard, Calendar as CalendarIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const DevoteeLayout = ({ children }) => {
    const { currentUser, logout } = useAuth();
    const { t } = useTranslation();
    const location = useLocation();

    if (!currentUser) {
        return <Navigate to="/login" />;
    }

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            console.error("Failed to log out", error);
        }
    };

    const navItems = [
        { path: '/devotee/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
        { path: '/devotee/calendar', label: 'Temple Calendar', icon: <CalendarIcon size={20} /> },
        { path: '/devotee/bookings', label: 'My Bookings', icon: <History size={20} /> },
        { path: '/devotee/profile', label: 'Profile', icon: <User size={20} /> },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
            {/* Sidebar */}
            <aside className="bg-white w-full md:w-64 border-r border-gray-200 flex-shrink-0 md:min-h-screen">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between md:block">
                    <Link to="/" className="text-xl font-bold text-primary font-serif block">
                        Pazhamala Devi
                    </Link>
                    <button className="md:hidden text-gray-500" onClick={handleLogout}>
                        <LogOut size={20} />
                    </button>
                </div>

                <nav className="p-4 space-y-1 overflow-x-auto flex md:block md:overflow-visible">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${location.pathname === item.path
                                ? 'bg-primary/10 text-primary'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                        >
                            {item.icon}
                            {item.label}
                        </Link>
                    ))}
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors mt-4"
                    >
                        <LogOut size={20} />
                        Logout
                    </button>

                    <Link
                        to="/"
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors"
                    >
                        <Home size={20} />
                        Back to Home
                    </Link>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-0 overflow-y-auto">
                {children}
            </main>
        </div>
    );
};

export default DevoteeLayout;
