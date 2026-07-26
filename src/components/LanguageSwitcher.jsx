import React, { useState, useRef, useEffect } from "react";
import { Globe, Check, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "@/lib/TranslationContext";

export default function LanguageSwitcher({ compact = false }) {
  const { language, setLanguage, languages } = useTranslation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const current = languages.find((l) => l.code === language) || languages[0];
  const filtered = languages.filter(
    (l) =>
      l.label.toLowerCase().includes(query.toLowerCase()) ||
      l.code.includes(query.toLowerCase())
  );

  return (
    <div ref={ref} className="relative">
      <Button
        variant="ghost"
        size={compact ? "icon" : "sm"}
        onClick={() => setOpen(!open)}
        className="text-gray-400 hover:text-white gap-1.5"
        title={current.label}
      >
        <Globe className="w-5 h-5" />
        {!compact && <span className="text-sm">{current.flag}</span>}
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            className="absolute right-0 mt-2 w-64 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden"
          >
            <div className="p-3 border-b border-white/10">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  placeholder="Search language..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-9 bg-white/5 border-white/10 text-white text-sm h-8"
                  autoFocus
                />
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="p-4 text-center text-gray-500 text-sm">No languages found</p>
              ) : (
                filtered.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left ${
                      lang.code === language ? "bg-blue-600/10" : ""
                    }`}
                  >
                    <span className="text-lg">{lang.flag}</span>
                    <span className={`flex-1 text-sm ${lang.code === language ? "text-white font-semibold" : "text-gray-300"}`}>
                      {lang.label}
                    </span>
                    {lang.code === language && <Check className="w-4 h-4 text-red-500" />}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}