import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { LogsProvider } from "./store/LogsContext";
import App from "./App";

// Tailwind CSS (compiled via PostCSS)
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <LogsProvider>
        <App />
      </LogsProvider>
    </BrowserRouter>
  </StrictMode>
);
