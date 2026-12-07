"use client"
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MdCallEnd } from 'react-icons/md';
import { FaMicrophone, FaMicrophoneSlash, FaVideo, FaVideoSlash } from 'react-icons/fa';
import { useStateProvider } from '@/context/StateContext';

export default function VideoCallModal({ isOpen, onClose, pcRef, localStream, remoteStream, onAnswer, onDecline }) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [callTime, setCallTime] = useState(0);

  const [{ currentChatUser }] = useStateProvider();

  // Start timer only when modal open and remote stream present
  useEffect(() => {
    const connected = !!remoteStream && isOpen;
    let iv;
    if (isOpen && connected) {
      setCallTime(0);
      iv = window.setInterval(() => setCallTime((p) => p + 1), 1000);
    }
    return () => {
      if (iv) window.clearInterval(iv);
    };
  }, [remoteStream, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (localVideoRef.current && localStream) localVideoRef.current.srcObject = localStream;
    if (remoteVideoRef.current && remoteStream) remoteVideoRef.current.srcObject = remoteStream;
  }, [isOpen, localStream, remoteStream]);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  const displayContact = currentChatUser || { name: 'caller', profile_image: '/favicon.ico' };

  // derive phase: 'calling' (outgoing), 'incoming' (callee view), 'connected'
  const phase = remoteStream ? 'connected' : isOpen ? 'calling' : 'idle';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="canvas fixed inset-0 z-50 sm:p-6">
          <motion.div initial={{ scale: 0.97, y: 12 }} animate={{ scale: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="relative h-full w-full overflow-hidden bg-[#e9ebef] dark:bg-[#1c1d22] sm:rounded-[32px] sm:shadow-lift">
            <div className="absolute inset-0">
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 20 }} className="text-center space-y-6">
                  <div className="relative mx-auto w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52">
                    {[0, 0.3, 0.6].map((d, i) => (
                      <motion.div key={i} className="absolute inset-0 rounded-full border-2 border-foreground/10" animate={{ scale: [1, 1.15 + i * 0.1, 1], opacity: [0.4 - i*0.1, 0, 0.4 - i*0.1] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: d }} />
                    ))}

                    <div className="absolute inset-4 sm:inset-5 md:inset-6 rounded-full overflow-hidden ring-4 ring-card shadow-lift bg-[radial-gradient(120%_90%_at_30%_20%,#fde8d7_0%,#f7d1c4_100%)]">
                      <img src={displayContact.profile_image} alt={displayContact.name} className="w-full h-full object-cover" />
                    </div>
                  </div>

                  <div>
                    <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.04em] text-foreground">{displayContact.name}</h2>
                    <p className="text-muted-foreground text-sm font-semibold mt-1.5">{phase === 'calling' ? 'Calling...' : phase === 'incoming' ? 'Incoming call' : 'Connected'}</p>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Remote video (fills) */}
            <div className="absolute inset-0">
              <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
            </div>

            {/* Top bar (only when connected) */}
            {(!!remoteStream && isOpen) && (
              <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="absolute top-0 left-0 right-0 p-4 sm:p-6 flex items-center">
                <div className="flex items-center gap-2.5 rounded-full bg-white/85 px-4 py-2 shadow-lift-soft backdrop-blur">
                  <div className="w-2 h-2 rounded-full bg-[#16a34a] animate-pulse" />
                  <span className="text-[#171717] text-sm font-bold tabular-nums">{formatTime(callTime)}</span>
                </div>
              </motion.div>
            )}

            {/* Self preview */}
            {videoEnabled && (
              <div className="absolute top-20 right-4 sm:top-6 sm:right-6 w-24 h-32 sm:w-36 sm:h-48 rounded-[20px] overflow-hidden bg-[#dfe4ec] ring-[3px] ring-white shadow-float">
                <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
              </div>
            )}

            {/* Bottom controls */}
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', damping: 25, delay: 0.3 }} className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 pb-8 sm:pb-12">
              <div className="mx-auto w-fit flex items-center justify-center gap-4 sm:gap-[18px] rounded-full bg-white/70 dark:bg-[#1c1d22]/70 backdrop-blur-xl px-4 py-3 shadow-lift-soft">
                {phase === 'incoming' ? (
                  <>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={onDecline || onClose} className="w-16 h-16 rounded-full bg-destructive-deep hover:bg-destructive text-white shadow-end flex items-center justify-center cursor-pointer">
                      <MdCallEnd size={24} />
                    </motion.button>

                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={onAnswer} className="w-20 h-20 rounded-full bg-success hover:brightness-110 text-white text-sm font-bold shadow-accept cursor-pointer">
                      Answer
                    </motion.button>
                  </>
                ) : (
                  <>
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => {
                      if (!localStream) return;
                      localStream.getAudioTracks().forEach((t) => (t.enabled = !t.enabled));
                      setMuted((p) => !p);
                    }} className={`w-14 h-14 sm:w-[62px] sm:h-[62px] rounded-full flex items-center justify-center transition-colors cursor-pointer ${muted ? 'bg-primary text-primary-foreground shadow-ink' : 'bg-card text-foreground shadow-float hover:bg-surface'}`}>
                      {muted ? <FaMicrophoneSlash size={22} /> : <FaMicrophone size={22} />}
                    </motion.button>

                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => {
                      if (!localStream) return;
                      localStream.getVideoTracks().forEach((t) => (t.enabled = !t.enabled));
                      setVideoEnabled((p) => !p);
                    }} className={`w-14 h-14 sm:w-[62px] sm:h-[62px] rounded-full flex items-center justify-center transition-colors cursor-pointer ${!videoEnabled ? 'bg-primary text-primary-foreground shadow-ink' : 'bg-card text-foreground shadow-float hover:bg-surface'}`}>
                      {videoEnabled ? <FaVideo size={22} /> : <FaVideoSlash size={22} />}
                    </motion.button>

                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => { try { onClose(); } catch (e) {} }} className="w-14 h-14 sm:w-[62px] sm:h-[62px] rounded-full bg-destructive-deep hover:bg-destructive text-white shadow-end flex items-center justify-center cursor-pointer">
                      <MdCallEnd size={26} />
                    </motion.button>
                  </>
                )}
              </div>
            </motion.div>

            <audio id="vc-remote-audio" autoPlay />
            <audio id="vc-local-audio" autoPlay muted />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
