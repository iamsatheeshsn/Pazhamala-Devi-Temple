/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: '#8B0000', // Deep Red (Temple/Kumkum)
                'primary-light': '#B22222',
                accent: '#FFD700', // Gold (Divine/Jewelry)
                bg: '#FFF8E7', // Cosmic Latte / Cream (Parchment/Traditional)
                'text-main': '#2C1810', // Dark Brown
                'text-muted': '#5D4037',
                border: '#DEB887',
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                // You might want a serif font for headings later, e.g., 'Playfair Display'
            },
            animation: {
                'marquee': 'marquee 25s linear infinite',
            },
            keyframes: {
                marquee: {
                    '0%': { transform: 'translateX(100%)' },
                    '100%': { transform: 'translateX(-100%)' },
                }
            }
        },
    },
    plugins: [],
}
