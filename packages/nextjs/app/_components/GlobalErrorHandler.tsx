"use client";

import { useEffect } from "react";

const GlobalErrorHandler: React.FC = () => {
  useEffect(() => {
    // Handle unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      // Check if it's an indexedDB error
      if (event.reason?.message?.includes("indexedDB")) {
        console.warn("IndexedDB not available in this environment, ignoring error");
        event.preventDefault();
        return;
      }

      // Log other unhandled rejections but don't crash the app
      console.warn("Unhandled promise rejection:", event.reason);
      event.preventDefault();
    };

    // Handle global errors
    const handleError = (event: ErrorEvent) => {
      // Check if it's an indexedDB error
      if (event.message?.includes("indexedDB")) {
        console.warn("IndexedDB not available in this environment, ignoring error");
        event.preventDefault();
        return;
      }

      // Log other errors but don't crash the app
      console.warn("Global error:", event.error);
      event.preventDefault();
    };

    // Add event listeners
    window.addEventListener("unhandledrejection", handleUnhandledRejection);
    window.addEventListener("error", handleError);

    // Cleanup
    return () => {
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
      window.removeEventListener("error", handleError);
    };
  }, []);

  return null;
};

export default GlobalErrorHandler;
