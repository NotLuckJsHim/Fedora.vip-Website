/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#38BDF8',
          light: '#7DD3FC',
          dim: '#0EA5E9',
          muted: 'rgba(56, 189, 248, 0.12)',
        },
        surface: {
          DEFAULT: '#070d1c',
          raised: '#0f1a32',
          card: '#0b1730',
          overlay: '#101e3d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-sm': '0 0 40px -12px rgba(56, 189, 248, 0.45)',
        card: '0 1px 0 0 rgba(255,255,255,0.06) inset, 0 24px 48px -24px rgba(0,0,0,0.55)',
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #7DD3FC 0%, #38BDF8 50%, #0EA5E9 100%)',
        'gradient-brand-subtle':
          'linear-gradient(135deg, rgba(125, 211, 252, 0.18) 0%, rgba(56, 189, 248, 0.08) 100%)',
      },
    },
  },
  plugins: [],
};
