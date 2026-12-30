import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/marcellus/latin-400.css";
import "@fontsource-variable/instrument-sans/wght.css";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
