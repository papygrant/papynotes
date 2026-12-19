/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  // chemins relatifs : le site marche à https://papygrant.github.io/papynotes/ comme en Artifact
  base: "./",
  plugins: [vue()],
  test: {
    environment: "jsdom",
  },
});
