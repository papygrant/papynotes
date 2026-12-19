// Point d'entrée : styles, application Vue, puis enregistrement.
import { createApp } from "vue";
import App from "./App.vue";
import { startStorage } from "./stores/notebook";
import "./styles/global.css";

// #app est en display:contents : l'en-tête et <main> se placent comme enfants de <body> (voir global.css)
createApp(App).mount("#app");
startStorage();
