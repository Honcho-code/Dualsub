/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './context/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary golden yellow from the design
        yellow: {
          DEFAULT: '#C9A227',
          50:  '#FDF8EC',
          100: '#FAF0CF',
          200: '#F5E09E',
          300: '#EFD06E',
          400: '#E8C040',
          500: '#C9A227',
          600: '#A8861F',
          700: '#866A18',
          800: '#644F12',
          900: '#42340B',
        },
        // Background layers
        dark: {
          DEFAULT: '#0A0A0A',
          100: '#111111',
          200: '#161616',
          300: '#1C1C1C',
          400: '#242424',
          500: '#2E2E2E',
          600: '#3A3A3A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      animation: {
        'carousel': 'carousel 40s linear infinite',
        'fade-up': 'fadeUp 0.5s ease forwards',
        'fade-in': 'fadeIn 0.3s ease forwards',
      },
      keyframes: {
        carousel: {
          from: { transform: 'translateX(0)' },
          to:   { transform: 'translateX(-50%)' },
        },
        fadeUp: {
          from: { opacity: 0, transform: 'translateY(16px)' },
          to:   { opacity: 1, transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: 0 },
          to:   { opacity: 1 },
        },
      },
    },
  },
  plugins: [],
};
