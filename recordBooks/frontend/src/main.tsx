import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles/App.css";

const rootElement = document.getElementById("root");
if (!rootElement) {
    throw new Error("React のマウント先が見つかりません。");
}

createRoot(rootElement).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
