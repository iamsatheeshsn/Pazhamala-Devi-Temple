import React from 'react';

const Footer = () => {
    return (
        <footer className="bg-primary text-white py-8 mt-auto pb-16">
            <div className="container mx-auto px-4 text-center">
                <h3 className="text-lg font-bold mb-2">Pazhamala Devi Temple</h3>
                <p className="text-sm opacity-80 mb-4">May the blessings of Devi be with you.</p>
                <div className="border-t border-primary-light pt-4 text-xs opacity-60">
                    &copy; {new Date().getFullYear()} Pazhamala Devi Temple. All rights reserved.
                </div>
            </div>
        </footer>
    );
};

export default Footer;
