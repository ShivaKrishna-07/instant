"use client";

import { Zap } from "lucide-react";
import { motion } from "framer-motion";
import React from "react";

// The film's logo: an ink tile with a white bolt, lifted by a soft shadow, and the word in heavy, tight type.
export default function Logo({ size = "md", showText = true }) {
  const sizes = {
    sm: { icon: 18, tile: "p-1.5 rounded-[10px]", text: "text-lg" },
    md: { icon: 24, tile: "p-2 rounded-xl", text: "text-2xl" },
    lg: { icon: 36, tile: "p-3 rounded-[18px]", text: "text-4xl" },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex items-center gap-2.5"
    >
      <div className={`relative bg-primary shadow-ink ${sizes[size].tile}`}>
        <Zap size={sizes[size].icon} className="text-primary-foreground" fill="currentColor" strokeWidth={2} />
      </div>
      {showText && <span className={`font-extrabold tracking-[-0.04em] text-foreground ${sizes[size].text}`}>Instant</span>}
    </motion.div>
  );
}
