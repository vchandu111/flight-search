import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Custom logger to filter out tsconfig warnings from parent directories
const customLogger = {
  warn: (msg) => {
    // Filter out tsconfig warnings from parent directories
    if (msg.includes('Cannot find base config file') && msg.includes('tsconfig.json')) {
      return;
    }
    console.warn(msg);
  },
  error: (msg) => console.error(msg),
  info: (msg) => console.log(msg),
  clearScreen: () => {},
  hasErrorLogged: () => false,
  hasWarnLogged: () => false,
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    fs: {
      // Restrict file system access to project root only
      strict: true,
      // Only allow serving files from project root
      allow: ['.'],
    },
  },
  customLogger,
})
