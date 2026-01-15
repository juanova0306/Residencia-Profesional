/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        'blue-gradient': 'linear-gradient(45deg, #001a3d, #1a5cb0)', // Nombre personalizado
      },
    },
  },
  plugins: [],
}