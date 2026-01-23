import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

const LanguageSwitcher = () => {
    const { i18n } = useTranslation();
    const [isOpen, setIsOpen] = React.useState(false);
    const dropdownRef = React.useRef(null);

    const languages = [
        { code: 'en', label: 'English', native: 'English' },
        { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
        { code: 'ta', label: 'Tamil', native: 'தமிழ்' }
    ];

    const currentLanguage = languages.find(lang => lang.code === i18n.language) || languages[0];

    const handleLanguageChange = (langCode) => {
        i18n.changeLanguage(langCode);
        setIsOpen(false);
    };

    // Close dropdown on click outside
    React.useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-white/90 hover:bg-white/10 hover:text-white transition-colors"
                title="Change Language"
            >
                <Globe size={20} />
                <span className="hidden lg:block text-sm font-medium">{currentLanguage.native}</span>
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-200 border border-gray-100">
                    <div className="px-4 py-2 border-b border-gray-100 mb-1">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Select Language</span>
                    </div>
                    {languages.map((lang) => (
                        <button
                            key={lang.code}
                            onClick={() => handleLanguageChange(lang.code)}
                            className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center justify-between ${i18n.language === lang.code
                                ? 'bg-primary/5 text-primary font-bold'
                                : 'text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            <span>{lang.native}</span>
                            {i18n.language === lang.code && (
                                <span className="h-2 w-2 rounded-full bg-primary"></span>
                            )}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LanguageSwitcher;
