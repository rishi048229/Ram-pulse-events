/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: {
            DEFAULT: '#EC6426',
            light: '#f08351',
            dark: '#cc541d',
          },
          yellow: {
            DEFAULT: '#F8A91F',
            light: '#f9ba4c',
          },
          cream: {
            DEFAULT: '#FDE3CF',
            light: '#fef1e7',
          },
          brown: {
            DEFAULT: '#632713',
            light: '#823419',
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'brand': '0 10px 15px -3px rgba(99, 39, 19, 0.1), 0 4px 6px -2px rgba(99, 39, 19, 0.05)',
      }
    },
  },
  plugins: [],
}
