import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [
          // No "@beta" needed, just the plugin name
          ["babel-plugin-react-compiler"], // Remove {target: '18'} if on React 19
        ],
      },
    }),
  ],
});
