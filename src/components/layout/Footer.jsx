import React from 'react';
import { Facebook, Instagram, Youtube, Twitter } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-primary text-white py-3 mt-auto pb-10">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4">

                    {/* Left Side: Spacer for alignment */}
                    <div className="hidden md:block"></div>

                    {/* Center: Content */}
                    <div className="text-center">
                        <h3 className="text-lg font-bold">Pazhamala Devi Temple</h3>
                        <p className="text-xs opacity-80 mb-1">May the blessings of Devi be with you.</p>
                        <div className="text-xs opacity-60">
                            &copy; {new Date().getFullYear()} All rights reserved.
                        </div>
                    </div>

                    {/* Right Side: Icons */}
                    <div className="flex justify-center md:justify-end gap-3">
                        <a href="#" className="p-2 rounded-full border-2 border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-primary transition-all shadow-[0_0_10px_rgba(250,204,21,0.3)]" aria-label="Facebook">
                            <Facebook size={16} />
                        </a>
                        <a href="#" className="p-2 rounded-full border-2 border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-primary transition-all shadow-[0_0_10px_rgba(250,204,21,0.3)]" aria-label="Instagram">
                            <Instagram size={16} />
                        </a>
                        <a href="#" className="p-2 rounded-full border-2 border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-primary transition-all shadow-[0_0_10px_rgba(250,204,21,0.3)]" aria-label="YouTube">
                            <Youtube size={16} />
                        </a>
                        <a href="#" className="p-2 rounded-full border-2 border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-primary transition-all shadow-[0_0_10px_rgba(250,204,21,0.3)]" aria-label="Twitter">
                            <Twitter size={16} />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
