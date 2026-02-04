import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter as Router } from "react-router-dom";
import { sepolia } from "thirdweb/chains";
import { ThirdwebProvider } from "thirdweb/react";

import { StateContextProvider } from "./context/index.jsx";
import "./index.css";
import App from "./App.jsx";


ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThirdwebProvider activeChain={sepolia} clientId={import.meta.env.VITE_THIRDWEB_CLIENT_ID}>
        <Router>
            <StateContextProvider>
                <App />
            </StateContextProvider>
        </Router>
    </ThirdwebProvider>
  </React.StrictMode>
);