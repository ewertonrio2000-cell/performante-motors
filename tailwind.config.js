/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: '1.5rem',
      screens: { '2xl': '1440px' },
    },
    extend: {
      colors: {
        ink: '#0A0A0A',
        onyx: '#141414',
        graphite: {
          DEFAULT: '#1C1C1E',
          light: '#2C2C2E',
          lighter: '#3C3C3E',
        },
        silver: {
          50: '#F3F3F3',
          100: '#E4E4E7',
          200: '#D6D6DA',
          300: '#C8C8CC',
          400: '#B0B0B4',
          500: '#9C9C9F',
          600: '#76767A',
          700: '#5A5A5C',
          800: '#3F3F41',
          900: '#252527',
        },
        bone: '#F5F5F0',
        platinum: '#D6D5CE',
        border: 'hsl(0 0% 18%)',
        ring: '#C8C8CC',
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'Oswald', 'Impact', 'sans-serif'],
        porsche: ['"911 Porscha"', '"Bebas Neue"', 'Impact', 'sans-serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        widest: '0.25em',
        'super-wide': '0.4em',
      },
      fontSize: {
        ghost: ['18rem', { lineHeight: '0.85', letterSpacing: '-0.04em', fontWeight: '700' }],
      },
      animation: {
        'fade-up': 'fade-up 0.8s ease-out forwards',
        'fade-in': 'fade-in 0.6s ease-out forwards',
        'shimmer': 'shimmer 3s linear infinite',
        'marquee': 'marquee 40s linear infinite',
        'marquee-reverse': 'marquee-reverse 40s linear infinite',
        'ken-burns': 'ken-burns 20s ease-out infinite alternate',
        'pulse-silver': 'pulse-silver 2.5s ease-in-out infinite',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-reverse': {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'ken-burns': {
          '0%': { transform: 'scale(1) translate(0,0)' },
          '100%': { transform: 'scale(1.08) translate(-1%, -1%)' },
        },
        'pulse-silver': {
          '0%,100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
      },
      backgroundImage: {
        'silver-gradient': 'linear-gradient(135deg, #E4E4E7 0%, #9C9C9F 50%, #C8C8CC 100%)',
        'silver-text': 'linear-gradient(180deg, #F3F3F3 0%, #9C9C9F 100%)',
        'dark-fade': 'linear-gradient(180deg, rgba(10,10,10,0) 0%, rgba(10,10,10,0.85) 70%, #0A0A0A 100%)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
