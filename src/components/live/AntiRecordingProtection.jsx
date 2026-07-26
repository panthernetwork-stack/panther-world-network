import React, { useEffect, useState } from "react";
import { ShieldAlert, MonitorOff, CameraOff } from "lucide-react";
import ForensicWatermark from "./ForensicWatermark";

export default function AntiRecordingProtection({ children }) {
  const [warning, setWarning] = useState("");
  const [devToolsOpen, setDevToolsOpen] = useState(false);

  useEffect(() => {
    // Block right-click on video container
    const handleContextMenu = (e) => {
      e.preventDefault();
      setWarning("Right-click disabled to protect performer content");
      setTimeout(() => setWarning(""), 3000);
    };

    // Block common recording/screenshot shortcuts
    const handleKeyDown = (e) => {
      const blockedCombos = [
        e.key === "PrintScreen",
        e.key === "F12",
        (e.ctrlKey || e.metaKey) && e.key === "s",
        (e.ctrlKey || e.metaKey) && e.key === "p",
        (e.ctrlKey || e.metaKey) && e.key === "u",
        (e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "i",
        (e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "I",
        (e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "c",
        (e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "C",
      ];

      if (blockedCombos.includes(true) || blockedCombos.some(Boolean)) {
        e.preventDefault();
        e.stopPropagation();
        setWarning("Screen capture shortcuts are disabled");
        setTimeout(() => setWarning(""), 3000);
        return false;
      }
    };

    // Detect DevTools opening via timing attack
    let checkInterval;
    const detectDevTools = () => {
      const threshold = 160;
      const start = performance.now();
      debugger;
      const end = performance.now();
      if (end - start > threshold) {
        setDevToolsOpen(true);
      } else {
        setDevToolsOpen(false);
      }
    };

    checkInterval = setInterval(detectDevTools, 1000);

    // Detect screen capture via screen sharing detection
    const detectScreenCapture = async () => {
      try {
        // If getDisplayMedia is being used, warn
        const originalGetDisplayMedia = navigator.mediaDevices.getDisplayMedia;
        navigator.mediaDevices.getDisplayMedia = function () {
          setWarning("Screen recording is not permitted");
          setTimeout(() => setWarning(""), 5000);
          return originalGetDisplayMedia.apply(this, arguments);
        };
      } catch (e) {
        // getDisplayMedia may not be available
      }
    };

    detectScreenCapture();

    // Block drag (prevents saving images)
    const handleDragStart = (e) => e.preventDefault();

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("dragstart", handleDragStart);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("dragstart", handleDragStart);
      clearInterval(checkInterval);
    };
  }, []);

  return (
    <div className="relative" style={{ userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" }}>
      {/* DevTools warning overlay */}
      {devToolsOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm rounded-lg">
          <div className="text-center p-6 max-w-md">
            <MonitorOff className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Developer Tools Detected</h3>
            <p className="text-gray-300 mb-4">
              Using developer tools during a live show may violate our content protection policy.
              Please close DevTools to continue watching.
            </p>
            <div className="text-sm text-red-400 flex items-center justify-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              Recording or capturing performer content is strictly prohibited
            </div>
          </div>
        </div>
      )}

      {/* Warning toast */}
      {warning && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-blue-600/90 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-lg animate-in fade-in slide-in-from-top-2">
          <CameraOff className="w-4 h-4" />
          {warning}
        </div>
      )}

      {children}
      <ForensicWatermark />
    </div>
  );
}