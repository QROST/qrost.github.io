/** @type {import('tailwindcss').Config} */
// Tailwind config for demos/wfoe-china only. Keeps the build scoped so adding
// other demos later does not blow up this CSS bundle.
//
// Scan this page alone. Dynamic utility classes live in the scripts.
module.exports = {
    darkMode: 'class',
    content: [
        './index.html',
        './assets/js/china-business.js',
        './assets/js/i18n-china-business.js',
        './assets/js/steps-render.js',
        './assets/data/*.json',
    ],
    // Safelist — only used if a future runtime adds classes that never appear
    // anywhere in source. Empty for now; document any additions inline.
    safelist: [],
    theme: {
        extend: {},
    },
    plugins: [],
};
