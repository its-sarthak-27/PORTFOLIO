import {LazyMotion,domAnimation,MotionConfig} from "framer-motion";
import {loadContent} from "./data/liveContent";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";
import PerformanceMode from "./components/PerformanceMode";
import "./index.css";

loadContent();
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <LazyMotion features={domAnimation}><MotionConfig reducedMotion="user"><PerformanceMode/><App /></MotionConfig></LazyMotion>
    </BrowserRouter>
  </StrictMode>
);import "./styles/refinements.css";
import "./styles/performance.css";

import "./styles/compact-scroll.css";
import "./styles/universe-theme.css";

import "./styles/readable-theme.css";
