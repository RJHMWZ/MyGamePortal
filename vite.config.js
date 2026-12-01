import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import gameManifestPlugin from "./scripts/game-manifest.js";

// https://vite.dev/config/
export default defineConfig({
  devtools: false,
  plugins: [react(), gameManifestPlugin()],
});
