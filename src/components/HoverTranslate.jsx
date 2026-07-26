import React, { useState } from "react";
import { useTranslation } from "@/lib/TranslationContext";

/**
 * HoverTranslate — wraps children and shows a tooltip with the
 * translated text when the user hovers. If the user's selected
 * language is English, the tooltip shows a quick-translate to
 * the browser's other language if detectable.
 *
 * Usage: <HoverTranslate>Some English text</HoverTranslate>
 */
export default function HoverTranslate({ children, className = "" }) {
  const { language, translateText } = useTranslation();
  const [hovered, setHovered] = useState(false);

  const original = typeof children === "string" ? children : "";
  const translated = translateText(original);

  // If already in user's language, no tooltip needed
  const sameLanguage = translated === original;

  if (sameLanguage) {
    return <span className={className}>{children}</span>;
  }

  return (
    <span
      className={`relative inline ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {children}
      {hovered && (
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2.5 py-1 bg-black text-white text-xs rounded-md whitespace-nowrap z-50 pointer-events-none shadow-lg border border-white/10">
          {translated}
          <span className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-black" />
        </span>
      )}
    </span>
  );
}