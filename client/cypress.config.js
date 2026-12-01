import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    // Vite dev server: `npm run dev` inside /client (defaults to 5173).
    // If you use the root `npm run dev` (Express serving the build), change to http://localhost:3000
    baseUrl: "http://localhost:3000",
    supportFile: false,
    video: true,
    screenshotOnRunFailure: true,
  },
});
