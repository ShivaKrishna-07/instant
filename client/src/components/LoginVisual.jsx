"use client";

import { motion } from "framer-motion";
import { Zap } from "lucide-react";

// The pitch film's backdrop: a near-white canvas, two faint lights (the accent and the tick blue), a soft dot
// grid, chat chips drifting around the logo tile in white and ink. Decoration only.
const CHIPS = [
  { text: "on my way", x: "12%", y: "16%", ink: false },
  { text: "see you at 6", x: "62%", y: "11%", ink: true },
  { text: "lol", x: "80%", y: "30%", ink: false },
  { text: "call me?", x: "8%", y: "40%", ink: true },
  { text: "sounds good", x: "70%", y: "66%", ink: false },
  { text: "running late", x: "16%", y: "70%", ink: false },
  { text: "yesss", x: "44%", y: "82%", ink: true },
  { text: "where are you?", x: "56%", y: "24%", ink: false },
];

function Light({ className, duration, dx, dy }) {
  return (
    <motion.div
      animate={{ x: [0, dx, 0], y: [0, dy, 0] }}
      transition={{ duration, repeat: Infinity, ease: "easeInOut" }}
      className={`absolute rounded-full blur-[140px] pointer-events-none ${className}`}
    />
  );
}

function Chip({ text, x, y, ink, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.6, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 0.4 + index * 0.08, type: "spring", stiffness: 260, damping: 18 }}
      className="absolute"
      style={{ left: x, top: y }}
    >
      <motion.span
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 5 + (index % 3), repeat: Infinity, ease: "easeInOut", delay: index * 0.3 }}
        className={`inline-flex items-center whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold tracking-[-0.01em] ${
          ink ? "bg-primary text-primary-foreground shadow-ink" : "bg-card text-foreground shadow-lift-soft"
        }`}
      >
        {text}
      </motion.span>
    </motion.div>
  );
}

function CenterMark() {
  return (
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
      {[...Array(3)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-foreground/10"
          initial={{ width: 120, height: 120, opacity: 0 }}
          animate={{ width: [120, 420], height: [120, 420], opacity: [0.6, 0] }}
          transition={{ duration: 4, repeat: Infinity, delay: i * 1.3, ease: "easeOut" }}
        />
      ))}
      <motion.div
        initial={{ scale: 0, rotate: -12 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 220, damping: 16 }}
        className="relative w-28 h-28 rounded-[30px] bg-primary shadow-[0_18px_40px_rgba(23,23,30,0.25)] flex items-center justify-center"
      >
        <Zap size={56} className="text-primary-foreground" fill="currentColor" strokeWidth={1.5} />
      </motion.div>
    </div>
  );
}

export default function LoginVisual() {
  return (
    <div className="canvas relative w-full h-full overflow-hidden">
      <Light className="bg-brand opacity-[0.08] -top-48 left-[10%] w-[620px] h-[620px]" duration={18} dx={40} dy={24} />
      <Light className="bg-tick opacity-[0.09] -bottom-56 -right-24 w-[600px] h-[600px]" duration={22} dx={-36} dy={-20} />

      <CenterMark />

      {CHIPS.map((c, i) => (
        <Chip key={c.text} {...c} index={i} />
      ))}

      {/* Bottom tagline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        className="absolute bottom-8 left-0 right-0 text-center"
      >
        <p className="text-xs text-muted-foreground font-bold tracking-[0.24em]">
          FAST · SECURE · BEAUTIFUL
        </p>
      </motion.div>
    </div>
  );
}
