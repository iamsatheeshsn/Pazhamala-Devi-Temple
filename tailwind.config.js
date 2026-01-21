/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#8B0000', // Deep Red
                    light: '#A52A2A',
                },
                accent: {
                    DEFAULT: '#FFD700', // Gold
                    light: '#FFEA70',
                },
                bg: '#FAFAFA',
                surface: '#FFFFFF',
                text: {
                    DEFAULT: '#1A1A1A',
                    muted: '#666666',
                },
                border: '#E5E5E5',
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
        },
    },
    plugins: [
        require("tailwindcss-animate"),
    ],
}
