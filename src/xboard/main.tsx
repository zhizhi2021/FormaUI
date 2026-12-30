import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../styles/globals.css";
import { XboardApp } from "./XboardApp";

const mountEl = document.getElementById("app") || document.getElementById("root");
if (mountEl) {
  createRoot(mountEl).render(
    <StrictMode>
      <XboardApp />
    </StrictMode>
  );
}
