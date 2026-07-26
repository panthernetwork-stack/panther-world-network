import React, { useEffect, useState, useRef } from "react";
import { ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";

/**
 * ForensicWatermark — overlays a subtle, animated watermark pattern
 * containing the viewer's user ID across the video surface.
 *
 * This does NOT make the screen appear black when recorded by a physical
 * camera (that requires hardware-level DRM / HDCP, which is not possible
 * via web technology). However, it ensures that ANY recording — whether
 * screen-captured or filmed with another phone — carries an embedded
 * forensic trail so leaked content can be traced back to the viewer.
 */
export default function ForensicWatermark() {
  const [userInfo, setUserInfo] = useState("");
  const canvasRef = useRef(null);

  useEffect(() => {
    base44.auth
      .me()
      .then((user) => {
        if (user) {
          const shortId = (user.id || "").slice(-8).toUpperCase();
          setUserInfo(`PWN·${shortId}`);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!userInfo) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animFrame;
    let offset = 0;
    const spacing = 240;

    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.offsetWidth;
        canvas.height = parent.offsetHeight;
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.save();
      ctx.font = "10px monospace";
      ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
      ctx.rotate((-22 * Math.PI) / 180);

      const ts = new Date().toISOString().slice(11, 19);
      const text = `${userInfo}·${ts}`;

      for (let y = -h; y < h * 2; y += 34) {
        for (let x = -w; x < w * 2; x += spacing) {
          ctx.fillText(text, x + offset, y);
        }
      }
      ctx.restore();

      offset = (offset + 0.25) % spacing;
      animFrame = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animFrame);
      window.removeEventListener("resize", resize);
    };
  }, [userInfo]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-30"
      />
      <div className="absolute top-2 right-2 z-30 flex items-center gap-1 px-2 py-1 rounded bg-black/50 backdrop-blur-sm pointer-events-none">
        <ShieldCheck className="w-3 h-3 text-blue-400" />
        <span className="text-[9px] text-white/70 font-medium uppercase tracking-wider">
          Protected
        </span>
      </div>
    </>
  );
}