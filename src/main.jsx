import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import seed from "./data/seed";
seed();
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* <BrowserRouter basename="/admin"> */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
