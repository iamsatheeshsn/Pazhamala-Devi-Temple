import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { Menu, X, User } from 'lucide-react';
import LanguageSwitcher from '../ui/LanguageSwitcher';

const Navbar = () => {
    const { currentUser, logout } = useAuth();
    const { t } = useTranslation();
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);
    const location = useLocation();

    const isActive = (path) => {
        return location.pathname === path ? 'text-accent font-bold' : 'hover:text-accent';
    };

    return (
        <nav className="bg-primary/95 backdrop-blur-md text-white shadow-lg sticky top-0 z-50 border-b border-white/10">
            <div className="w-full px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                    {/* Logo */}
                    <Link to="/" className="text-xl font-bold flex items-center gap-3 group">
                        <div className="relative">
                            <div className="absolute inset-0 bg-accent blur opacity-20 group-hover:opacity-40 transition-opacity rounded-full"></div>
                            <img
                                src="/logo.png"
                                alt="Pazhamala Devi Temple Logo"
                                className="h-14 w-14 object-contain bg-white rounded-full border-2 border-accent shadow-md relative z-10 transition-transform group-hover:scale-105"
                            />
                        </div>
                        <div className="flex flex-col">
                            <span className="hidden sm:block text-lg leading-tight tracking-wide">Pazhamala Devi Temple</span>
                            <span className="text-[10px] text-accent/80 font-medium tracking-widest uppercase hidden sm:block">Divine Presence</span>
                            <span className="sm:hidden font-semibold">Pazhamala Devi</span>
                        </div>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-1">
                        <NavLink to="/" label={t('nav.home')} active={location.pathname === '/'} />
                        <NavLink to="/poojas" label={t('nav.poojas')} active={location.pathname === '/poojas'} />
                        <NavLink to="/events" label={t('nav.events')} active={location.pathname === '/events'} />
                        <NavLink to="/gallery" label={t('nav.gallery')} active={location.pathname === '/gallery'} />

                        {/* Dropdown for Committees could be nice, but sticking to flat for now */}
                        <NavLink to="/main-committee" label={t('nav.main_committee')} active={location.pathname === '/main-committee'} />
                        <NavLink to="/utsav-committee" label={t('nav.utsav_committee')} active={location.pathname === '/utsav-committee'} />

                        <div className="w-px h-6 bg-white/20 mx-2"></div>

                        {currentUser ? (
                            <>
                                <NavLink
                                    to={currentUser.role === 'admin' ? "/admin/dashboard" : "/devotee/dashboard"}
                                    label={t('nav.dashboard')}
                                    active={location.pathname.includes('dashboard')}
                                />
                                <button
                                    onClick={() => logout()}
                                    className="ml-2 px-4 py-2 rounded-full border border-white/30 hover:bg-white hover:text-primary transition-all text-sm font-medium"
                                >
                                    {t('nav.logout')}
                                </button>
                            </>
                        ) : (
                            <Link
                                to="/login"
                                className={`ml-2 flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent text-primary font-bold hover:bg-white hover:shadow-lg transition-all transform hover:-translate-y-0.5 ${isActive('/login')}`}
                            >
                                <User size={18} />
                                <span>{t('nav.login')}</span>
                            </Link>
                        )}
                    </div>

                    {/* Language Switcher (Desktop & Mobile) */}
                    <div className="mr-2 md:mr-0">
                        <LanguageSwitcher />
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden text-white p-2 hover:bg-white/10 rounded-lg transition-colors"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>

                {/* Mobile Menu Dropdown */}
                {isMenuOpen && (
                    <div className="md:hidden py-4 border-t border-white/10 animate-fade-in-down">
                        <div className="flex flex-col gap-2">
                            <MobileNavLink to="/" label={t('nav.home')} onClick={() => setIsMenuOpen(false)} active={location.pathname === '/'} />
                            <MobileNavLink to="/poojas" label={t('nav.poojas')} onClick={() => setIsMenuOpen(false)} active={location.pathname === '/poojas'} />
                            <MobileNavLink to="/events" label={t('nav.events')} onClick={() => setIsMenuOpen(false)} active={location.pathname === '/events'} />
                            <MobileNavLink to="/gallery" label={t('nav.gallery')} onClick={() => setIsMenuOpen(false)} active={location.pathname === '/gallery'} />
                            <MobileNavLink to="/main-committee" label={t('nav.main_committee')} onClick={() => setIsMenuOpen(false)} active={location.pathname === '/main-committee'} />
                            <MobileNavLink to="/utsav-committee" label={t('nav.utsav_committee')} onClick={() => setIsMenuOpen(false)} active={location.pathname === '/utsav-committee'} />

                            <div className="h-px bg-white/10 my-2"></div>

                            {currentUser ? (
                                <>
                                    <MobileNavLink
                                        to={currentUser.role === 'admin' ? "/admin/dashboard" : "/devotee/dashboard"}
                                        label={t('nav.dashboard')}
                                        onClick={() => setIsMenuOpen(false)}
                                        active={location.pathname.includes('dashboard')}
                                    />
                                    <button
                                        onClick={() => { logout(); setIsMenuOpen(false); }}
                                        className="text-left w-full px-4 py-3 rounded-lg hover:bg-white/10 text-red-200 transition-colors"
                                    >
                                        {t('nav.logout')}
                                    </button>
                                </>
                            ) : (
                                <MobileNavLink to="/login" label={t('nav.login')} onClick={() => setIsMenuOpen(false)} active={location.pathname === '/login'} />
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

const NavLink = ({ to, label, active }) => (
    <Link
        to={to}
        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${active
            ? 'bg-white/20 text-accent shadow-inner'
            : 'text-white/90 hover:bg-white/10 hover:text-white'
            }`}
    >
        {label}
    </Link>
);

const MobileNavLink = ({ to, label, onClick, active }) => (
    <Link
        to={to}
        onClick={onClick}
        className={`block px-4 py-3 rounded-lg text-base font-medium transition-colors ${active
            ? 'bg-white/20 text-accent'
            : 'text-white/90 hover:bg-white/10'
            }`}
    >
        {label}
    </Link>
);

export default Navbar;
