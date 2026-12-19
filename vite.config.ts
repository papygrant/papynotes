/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import ui from "@nuxt/ui/vite";

export default defineConfig({
  // chemins relatifs : le site marche à https://papygrant.github.io/papynotes/ comme en Artifact
  base: "./",
  plugins: [
    vue(),
    ui({
      // pas de pages : pas de vue-router ; thème toujours sombre (classe "dark" sur <html>)
      router: false,
      colorMode: false,
      // icônes Lucide intégrées au build (pas de chargement depuis internet)
      icon: { clientBundle: { scan: true } },
      ui: {
        // or (défini dans styles/global.css) et graphite ; pas de vert
        colors: { primary: "gold", neutral: "zinc", success: "gold" },
      },
    }),
  ],
  test: {
    environment: "jsdom",
  },
});
