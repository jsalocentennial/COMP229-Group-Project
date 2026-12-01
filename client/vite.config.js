// import react from '@vitejs/plugin-react'    //default layout for vite.config.js
// import { defineConfig } from 'vite'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
// })

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    resolve: {
        dedupe: ["react", "react-dom"],
    },
    server: {
        proxy: {
            "/api": {
                target: "http://localhost:3000",
                changeOrigin: true,
            },
        },
    },
    build: {
        manifest: true,
    },
    test: {
        environment: "jsdom",
        globals: false,
        setupFiles: ["./src/test/setup.js"],
        css: false,
    },
});