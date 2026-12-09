import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// Builds to a single self-contained index.html so it can be hosted anywhere
// (or opened straight from the phone).
export default defineConfig({
  base: "./",
  plugins: [react(), viteSingleFile()],
});
