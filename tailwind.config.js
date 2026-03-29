/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js}"],
  safelist: [
    "text-center",
    "text-red-600",
    "text-gray-700",
    "text-white",
    "bg-blue-500",
    "bg-blue-600",
    "bg-gray-300",
    "text-red-800",
    "bg-red-200",
    "bg-slate-700",
    "border",
    "px-3",
    "py-2",
    "font-medium",
    "mr-2",
    "ml-2",
    "h-12",
    "mb-4",
    "m-2",
    "bg-emerald-500",
    "mt-6",
    " rounded-md", "border", "border-red-300", "bg-red-50", "px-4", "py-3", "text-sm"," text-red-700"
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};