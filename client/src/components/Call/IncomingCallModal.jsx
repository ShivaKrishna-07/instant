"use client"
import React from 'react';
import { Phone, Video } from 'lucide-react';

// The film's incoming-call card: a white sheet on a soft blur, the caller big and bold, red and green pills.
export default function IncomingCallModal({ isOpen, callerName, kind = 'video', onAccept, onReject }) {
  if (!isOpen) return null;

  const Icon = kind === 'voice' ? Phone : Video;

  return (
    <div className="fixed inset-0 bg-[rgba(23,23,30,0.32)] dark:bg-black/60 backdrop-blur-[3px] z-50 flex items-center justify-center p-4 animate-fade">
      <div className="w-full max-w-[380px] bg-card text-card-foreground rounded-sheet p-7 text-center shadow-lift animate-pop">
        <div className="relative mx-auto mb-5 w-16 h-16">
          <span className="absolute inset-0 rounded-[20px] bg-success/20 animate-ping" />
          <span className="relative grid h-full w-full place-items-center rounded-[20px] bg-success-soft text-success">
            <Icon size={26} strokeWidth={2.3} />
          </span>
        </div>
        <div className="text-muted-foreground text-sm font-semibold">Incoming {kind === 'voice' ? 'voice' : 'video'} call</div>
        <div className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-foreground">{callerName || 'Unknown'}</div>
        <div className="mt-7 grid grid-cols-2 gap-3">
          <button onClick={onReject} className="press h-12 rounded-full bg-destructive-deep text-white font-bold shadow-end hover:bg-destructive cursor-pointer">Reject</button>
          <button onClick={onAccept} className="press h-12 rounded-full bg-success text-white font-bold shadow-accept hover:brightness-110 cursor-pointer">Accept</button>
        </div>
      </div>
    </div>
  );
}
