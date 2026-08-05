/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // PsychCure brand (matching iOS teal)
        primary: '#0d9488',      // teal-600
        'primary-light': '#5eead4', // teal-300
        secondary: '#6366f1',    // indigo-500
        accent: '#00CED1',       // iOS .teal
        'brand-blue': '#007AFF', // iOS system blue
        surface: '#F8F9FB',
        'surface-card': '#FFFFFF',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        'ios': '1.5rem',        // iOS card corner radius
        'ios-xl': '2rem',
        'ios-2xl': '2.5rem',
        'ios-3xl': '3rem',
      },
      boxShadow: {
        'ios': '0 2px 12px rgba(0,0,0,0.06)',
        'ios-md': '0 4px 20px rgba(0,0,0,0.08)',
        'ios-lg': '0 8px 30px rgba(0,0,0,0.12)',
        'teal': '0 4px 16px rgba(13, 148, 136, 0.3)',
        'blue': '0 4px 16px rgba(0, 122, 255, 0.25)',
      },
      animation: {
        'breathe': 'breathe 3s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
      },
    },
  },
  plugins: [],
}
