export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      spacing: {
        // 8px grid system
        'xs': '0.5rem',    // 8px
        'sm': '1rem',      // 16px
        'md': '1.5rem',    // 24px
        'lg': '2rem',      // 32px
        'xl': '3rem',      // 48px
        '2xl': '4rem',     // 64px
      },
      colors: {
        primary: '#007AFF',      // Blue
        secondary: '#5AC8FA',    // Light Blue
        accent: '#FF3B30',       // Red
        success: '#34C759',      // Green
        warning: '#FF9500',      // Orange
        background: '#F8F9FA',   // Light Gray
        surface: '#FFFFFF',      // White
        text: {
          primary: '#1A1A1A',    // Dark Gray
          secondary: '#666666',  // Medium Gray
          tertiary: '#999999',   // Light Gray
        },
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'base': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        'md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      },
      borderRadius: {
        'xs': '0.25rem',   // 4px
        'sm': '0.375rem', // 6px
        'base': '0.5rem', // 8px
        'md': '0.75rem',  // 12px
        'lg': '1rem',     // 16px
      },
    },
  },
  plugins: [],
}
