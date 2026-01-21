import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Menu, X, User } from 'lucide-react';

const Navbar = () => {
    const { currentUser, logout } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);

    return (
        <nav className="bg-primary text-white shadow-md sticky top-0 z-50">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/" className="text-xl font-bold flex items-center gap-2">
                        <img
                            src="/logo.png"
                            alt="Pazhamala Devi Temple Logo"
                            className="h-12 w-12 object-contain bg-white rounded-full border-2 border-accent shadow-sm"
                        />
                        <span className="hidden sm:block">Pazhamala Devi Temple</span>
                        <span className="sm:hidden">Pazhamala Devi</span>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-6">
                        <Link to="/" className="hover:text-accent transition-colors">Home</Link>
                        <Link to="/events" className="hover:text-accent transition-colors">Events</Link>

                        {currentUser ? (
                            <>
                                <Link to="/admin/dashboard" className="hover:text-accent transition-colors">Dashboard</Link>
                                <button onClick={() => logout()} className="btn btn-outline border-white text-white hover:bg-white hover:text-primary">
                                    Logout
                                </button>
                            </>
                        ) : (
                            <Link to="/login" className="flex items-center gap-1 hover:text-accent transition-colors">
                                <User size={18} /> Login
                            </Link>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden text-white"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {/* Mobile Menu Dropdown */}
                {isMenuOpen && (
                    <div className="md:hidden pb-4 pt-2 border-t border-primary-light">
                        <div className="flex flex-col gap-3">
                            <Link to="/" className="block py-2 hover:text-accent" onClick={() => setIsMenuOpen(false)}>Home</Link>
                            <Link to="/events" className="block py-2 hover:text-accent" onClick={() => setIsMenuOpen(false)}>Events</Link>
                            {currentUser ? (
                                <>
                                    <Link to="/admin/dashboard" className="block py-2 hover:text-accent" onClick={() => setIsMenuOpen(false)}>Dashboard</Link>
                                    <button onClick={() => { logout(); setIsMenuOpen(false); }} className="text-left py-2 hover:text-accent">
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <Link to="/login" className="block py-2 hover:text-accent" onClick={() => setIsMenuOpen(false)}>Login</Link>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
