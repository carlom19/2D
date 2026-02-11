/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "var(--color-surface)",
                foreground: "var(--color-text)",
                primary: {
                    DEFAULT: "var(--color-primary)",
                    hover: "var(--color-primary-hover)",
                },
                surface: {
                    DEFAULT: "var(--color-surface)",
                    light: "var(--color-surface-light)",
                    lighter: "var(--color-surface-lighter)",
                },
                border: "var(--color-border)",
            }
        },
    },
    plugins: [],
}
