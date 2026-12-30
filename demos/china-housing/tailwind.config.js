/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  // Baked numeric and geographic data contain no markup. Scan templates only.
  content: ['./index.html', './assets/js/*.js'],
  theme: { extend: { fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] } } },
  plugins: [],
};
