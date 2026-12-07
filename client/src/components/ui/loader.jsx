import React from "react";
import { motion } from "framer-motion";
import Logo from "@/components/Logo";

// A quiet loader: a thin ink ring and the three "typing" dots from the film's chat, no glow.
export default function Loader({ wrapperClass = "", message = null, logoSize = "sm" }) {
  return (
    <div className={`flex flex-col items-center justify-center ${wrapperClass}`}>
      <div className="relative flex items-center justify-center">
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="relative w-9 h-9">
            <div className="absolute inset-0 rounded-full border-[2.5px] border-muted" />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="w-full h-full rounded-full border-[2.5px] border-transparent border-t-primary" />
            </motion.div>
          </div>

          <div className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-2">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                animate={{ y: [0, -3, 0], opacity: [0.35, 1, 0.35] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
                className="w-1.5 h-1.5 rounded-full bg-muted-foreground"
              />
            ))}
          </div>

          {/* {message && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-1 text-sm text-muted-foreground">
              {message}
            </motion.p>
          )} */}
        </div>
      </div>
    </div>
  );
}
