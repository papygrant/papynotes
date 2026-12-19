// Point d'entrée : styles, Nuxt UI, application Vue, puis enregistrement.
import "./styles/global.css";
import { createApp } from "vue";
import ui from "@nuxt/ui/vue-plugin";
import App from "./App.vue";
import { startStorage } from "./stores/notebook";

createApp(App).use(ui).mount("#app");
startStorage();
