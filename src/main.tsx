import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles/globals.css";
import App from "./App";
import AuthDemo from "./AuthDemo";
import DashboardDemo from "./DashboardDemo";
import AdminDemo from "./AdminDemo";
import { XboardApp } from "./xboard/XboardApp";

type ViewMode = "dashboard" | "gallery" | "auth" | "admin" | "xboard";

function readMode(): ViewMode {
  if (window.location.hash === "#xboard") return "xboard";
  if (window.location.hash === "#admin") return "admin";
  if (window.location.hash === "#gallery") return "gallery";
  if (window.location.hash === "#auth") return "auth";
  return "dashboard";
}

function Root() {
  const [mode, setMode] = useState<ViewMode>(readMode);
  const [routeTick, setRouteTick] = useState(0);

  useEffect(() => {
    const onHash = () => {
      setMode(readMode());
      setRouteTick((t) => t + 1);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const switchMode = (next: ViewMode) => {
    if (next === mode) return;
    const apply = () => {
      window.location.hash = `#${next}`;
      setMode(next);
      setRouteTick((t) => t + 1);
      window.scrollTo({ top: 0, behavior: "auto" });
    };

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => unknown;
    };

    if (!prefersReduced && typeof doc.startViewTransition === "function") {
      doc.startViewTransition(apply);
    } else {
      apply();
    }
  };

  let content = (
    <DashboardDemo
      onOpenAdmin={() => switchMode("admin")}
      onOpenGallery={() => switchMode("gallery")}
      onOpenAuth={() => switchMode("auth")}
    />
  );

  if (mode === "xboard") {
    content = (
      <XboardApp
        embedded
        onExitEmbedded={() => switchMode("dashboard")}
      />
    );
  } else if (mode === "admin") {
    content = (
      <AdminDemo
        onOpenDashboard={() => switchMode("dashboard")}
        onOpenAuth={() => switchMode("auth")}
        onOpenGallery={() => switchMode("gallery")}
      />
    );
  } else if (mode === "gallery") {
    content = (
      <App
        onOpenAdmin={() => switchMode("admin")}
        onOpenDashboard={() => switchMode("dashboard")}
        onOpenAuth={() => switchMode("auth")}
      />
    );
  } else if (mode === "auth") {
    content = (
      <AuthDemo
        onOpenAdmin={() => switchMode("admin")}
        onOpenDashboard={() => switchMode("dashboard")}
        onOpenGallery={() => switchMode("gallery")}
      />
    );
  }

  return (
    <>
      {routeTick > 0 && (
        <div
          key={`route-${routeTick}`}
          aria-hidden="true"
          className="forma-route-bar pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2.5px] bg-accent"
        />
      )}
      <div key={mode} className="forma-page-in">
        {content}
      </div>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
