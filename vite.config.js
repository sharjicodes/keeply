import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  base: "./",
  plugins: [
    VitePWA({
      manifest: {
        name: "Keeply — Personal library",
        short_name: "Keeply",
        display: "standalone",
        theme_color: "#7552ed",
        background_color: "#ffffff",
        icons: [{ src: "mark.svg", sizes: "any", type: "image/svg+xml" }],
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ["**/*.{js,html,css,jpg,svg,woff2}"],
      },
    }),
  ],
});
