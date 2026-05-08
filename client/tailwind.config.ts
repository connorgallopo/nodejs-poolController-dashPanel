import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './messageManager.html', './src/**/*.{ts,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: { extend: {} },
} satisfies Config;
