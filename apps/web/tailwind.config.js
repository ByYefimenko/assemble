/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Figtree', 'Avenir Next', 'system-ui', 'sans-serif'],
        serif: ['Newsreader', 'Times New Roman', 'Georgia', 'serif'],
      },
      colors: {
        ink: '#000000',
        paper: '#ffffff',
        fog: '#f1f1f1',
        graphite: '#4a4a4a',
        mist: '#9a9a9a',
        hairline: '#e4e4e4',
        // Legacy aliases kept so any stray utility still resolves to the new palette.
        tg: {
          bg: '#ffffff',
          text: '#000000',
          hint: '#9a9a9a',
          link: '#000000',
          button: '#000000',
          'button-text': '#ffffff',
          secondary: '#f1f1f1',
        },
      },
      borderRadius: {
        ink: '4px',
      },
      letterSpacing: {
        cap: '0.08em',
      },
    },
  },
  plugins: [],
};
