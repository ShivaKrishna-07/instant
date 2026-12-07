import React from "react";
import { motion } from "framer-motion";

export function ChatSkeleton() {
  const skeletonMessages = [
    { isOwn: false, width: "60%" },
    { isOwn: true, width: "45%" },
    { isOwn: false, width: "70%" },
    { isOwn: true, width: "55%" },
    { isOwn: false, width: "40%" },
    { isOwn: true, width: "65%" },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-card">
      <div className="h-16 sm:h-[68px] px-3 sm:px-4 flex items-center gap-3 border-b border-border bg-surface shrink-0">
        <div className="w-[42px] h-[42px] rounded-full bg-muted shimmer" />
        <div className="space-y-2">
          <div className="h-4 w-24 sm:w-32 bg-muted rounded-full shimmer" />
          <div className="h-3 w-16 bg-muted rounded-full shimmer" />
        </div>
      </div>

      <div className="flex-1 overflow-hidden px-3 sm:px-5 py-5 space-y-3">
        {skeletonMessages.map((msg, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={`flex ${msg.isOwn ? "justify-end" : "justify-start"}`}
          >
            <div className={`flex flex-col gap-1.5 ${msg.isOwn ? "items-end" : "items-start"}`} style={{ width: msg.width }}>
              <div className={`h-11 sm:h-12 w-full rounded-bubble ${msg.isOwn ? "rounded-br-[4px] bg-primary/10" : "rounded-bl-[4px] bg-muted"} shimmer`} />
            </div>
          </motion.div>
        ))}

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="flex justify-center pt-4">
          <div className="flex gap-1.5 rounded-full bg-muted px-3 py-2">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-muted-foreground"
                animate={{ y: [0, -3, 0], opacity: [0.35, 1, 0.35] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
              />
            ))}
          </div>
        </motion.div>
      </div>

      <div className="min-h-[68px] px-3 sm:px-4 py-3 border-t border-border bg-surface shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-muted shimmer" />
          <div className="flex-1 h-10 rounded-full bg-muted shimmer" />
          <div className="w-[42px] h-[42px] rounded-full bg-primary/15" />
        </div>
      </div>
    </div>
  );
}

export default ChatSkeleton;
