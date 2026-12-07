import Image from "next/image";
import React from "react";

import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
function Empty() {
  return <div className="canvas flex-1 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center text-center gap-5"
          >
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[28px] bg-card shadow-lift-soft flex items-center justify-center">
              <MessageCircle size={34} strokeWidth={2.2} className="text-foreground sm:w-10 sm:h-10" />
            </div>
            <div className="px-4 space-y-1.5">
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-[-0.03em]">Select a conversation</h3>
              <p className="text-muted-foreground text-sm sm:text-base font-medium">
                Choose a chat from the sidebar to start messaging
              </p>
            </div>
          </motion.div>
        </div>
}

export default Empty;
