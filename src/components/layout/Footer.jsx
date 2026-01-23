import React from 'react';
import { useTranslation } from 'react-i18next';
import { Facebook, Instagram, Youtube, Twitter } from 'lucide-react';

const Footer = ({ hasTicker }) => {
    const { t } = useTranslation();
    return (
        <footer className={"bg-primary text-white mt-auto pt-3 " + (hasTicker ? "pb-12" : "pb-3")}>
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4">

                    {/* Left Side: Logo & Brand */}
                    <div className="hidden md:flex items-center gap-3">
                        <img src="/logo.png" alt="Logo" className="h-10 w-10 object-contain bg-white rounded-full border border-accent p-0.5" />
                        <div className="flex flex-col">
                            <span className="font-bold text-sm leading-tight">Pazhamala Devi</span>
                            <span className="text-[10px] text-accent uppercase tracking-wider">Temple</span>
                        </div>
                    </div>

                    {/* Center: Content */}
                    <div className="text-center">
                        <h3 className="text-lg font-bold md:hidden">Pazhamala Devi Temple</h3>
                        <p className="text-xs opacity-80 mb-1">{t('footer.rights')}</p>
                        <div className="text-xs opacity-60">
                            &copy; {new Date().getFullYear()} {t('footer.rights')}
                        </div>
                    </div>

                    {/* Right Side: Icons */}
                    <div className="flex justify-center md:justify-end gap-3">
                        <a href="#" className="p-2 rounded-full border border-accent text-accent hover:bg-accent hover:text-primary transition-all shadow-[0_0_10px_rgba(255,215,0,0.2)]" aria-label="Facebook">
                            <Facebook size={16} />
                        </a>
                        <a href="#" className="p-2 rounded-full border border-accent text-accent hover:bg-accent hover:text-primary transition-all shadow-[0_0_10px_rgba(255,215,0,0.2)]" aria-label="Instagram">
                            <Instagram size={16} />
                        </a>
                        <a href="#" className="p-2 rounded-full border border-accent text-accent hover:bg-accent hover:text-primary transition-all shadow-[0_0_10px_rgba(255,215,0,0.2)]" aria-label="YouTube">
                            <Youtube size={16} />
                        </a>
                        <a href="#" className="p-2 rounded-full border border-accent text-accent hover:bg-accent hover:text-primary transition-all shadow-[0_0_10px_rgba(255,215,0,0.2)]" aria-label="Twitter">
                            <Twitter size={16} />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
