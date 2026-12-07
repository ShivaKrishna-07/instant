import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "@/components/Logo";

export function GlobalLoader({ isLoading, message = "Loading..." }) {
  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="canvas fixed inset-0 z-50 flex flex-col items-center justify-center"
        >
          <div className="relative z-10 flex flex-col items-center gap-8">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              <Logo size="lg" />
            </motion.div>

            <div className="flex flex-col items-center gap-6">
              <div className="flex items-center gap-1.5 rounded-full bg-card px-4 py-3 shadow-lift-soft">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ y: [0, -4, 0], opacity: [0.35, 1, 0.35] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
                    className="w-2 h-2 rounded-full bg-foreground"
                  />
                ))}
              </div>

              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-sm font-semibold text-muted-foreground">
                {message}
              </motion.p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default GlobalLoader;
