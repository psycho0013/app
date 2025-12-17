/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
    theme: {
        extend: {
            colors: {
                'cyan-fluid': '#00d2ff',
                'deep-medical': '#3a7bd5',
                'soft-coral': '#ff6b6b',
                'glass-surface': 'rgba(255, 255, 255, 0.15)',
            },
            fontFamily: {
                // Add custom fonts here if needed later
            }
        },
    },
    plugins: [],
}
