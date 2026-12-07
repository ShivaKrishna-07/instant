"use client"
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Phone, Volume2, VolumeX } from "lucide-react";
import { useStateProvider } from '@/context/StateContext';

export default function VoiceCallModal({
  isOpen,
  onClose,
  localStream,
  remoteStream,
  onAnswer,
  onDecline
}) {
  const [muted, setMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(false);
  const [callTime, setCallTime] = useState(0);

  const [{ currentChatUser }] = useStateProvider();

  // start timer only when modal open and remote stream is present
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
    const remoteAudio = document.getElementById('vc-remote-audio');
    const localAudio = document.getElementById('vc-local-audio');
    if (remoteAudio && remoteStream) remoteAudio.srcObject = remoteStream;
    if (localAudio && localStream) localAudio.srcObject = localStream;
  }, [isOpen, localStream, remoteStream]);

  const toggleMute = () => {
    if (!localStream) return;
    localStream.getAudioTracks().forEach((t) => (t.enabled = !t.enabled));
    setMuted((p) => !p);
  };

  if (!isOpen) return null;

  const displayContact = currentChatUser || { name: 'caller', avatar: '/favicon.ico' };

  const phase = remoteStream ? 'connected' : isOpen ? 'calling' : 'idle';

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };
  const connected = !!remoteStream && isOpen;


  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="canvas fixed inset-0 z-50"
        >
          <div className="relative h-full w-full flex flex-col">

            {/* Top bar (show only when connected) */}
            {(connected) && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="relative z-10 p-4 sm:p-6 flex items-center justify-center"
              >
                <div className="flex items-center gap-2.5 rounded-full bg-card px-4 py-2 shadow-lift-soft">
                  <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                  <span className="text-foreground text-sm font-bold tabular-nums">
                    {formatTime(callTime)}
                  </span>
                </div>
              </motion.div>
            )}


            {/* Center profile */}
            <div className="flex-1 relative z-10 flex items-center justify-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", damping: 20 }}
                className="text-center space-y-6"
              >
                <div className="relative mx-auto w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52">
                  {[0, 0.3, 0.6].map((d, i) => (
                    <motion.div
                      key={i}
                      className="absolute inset-0 rounded-full border-2 border-foreground/10"
                      animate={{ scale: [1, 1.25 + i * 0.15, 1], opacity: [0.25, 0, 0.25] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: d }}
                    />
                  ))}

                  <motion.div
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    className="absolute inset-4 sm:inset-5 md:inset-6 rounded-full overflow-hidden ring-4 ring-card shadow-lift bg-[radial-gradient(120%_90%_at_30%_20%,#fde8d7_0%,#f7d1c4_100%)]"
                  >
                    <img
                      src={displayContact.profile_image}
                      alt={displayContact.name}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="space-y-2"
                >
                  <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.04em] text-foreground">
                    {displayContact.name}
                  </h2>
                  <p className="text-muted-foreground text-sm font-semibold">
                    {phase === 'calling'
                      ? 'Calling...'
                      : phase === 'incoming'
                        ? 'Incoming call'
                        : 'Voice call'}
                  </p>
                </motion.div>
              </motion.div>
            </div>

            {/* Bottom controls */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", damping: 25, delay: 0.3 }}
              className="relative z-10 p-6 sm:p-8 pb-8 sm:pb-12"
            >
              <div className="glass mx-auto w-fit flex items-center justify-center gap-4 sm:gap-5 rounded-full px-4 py-3 shadow-lift-soft">
                {phase === 'incoming' ? (
                  <>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={onDecline || onClose}
                      className="w-16 h-16 rounded-full bg-destructive-deep hover:bg-destructive 
                                 text-white shadow-end flex items-center justify-center cursor-pointer"
                    >
                      <Phone size={28} strokeWidth={2.2} className="rotate-[135deg]" />
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={onAnswer}
                      className="w-20 h-20 rounded-full bg-success hover:brightness-110 
                                 text-white text-sm font-bold shadow-accept cursor-pointer"
                    >
                      Answer
                    </motion.button>
                  </>
                ) : (
                  <>
                    {/* Mute */}
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={toggleMute}
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full 
                        flex items-center justify-center transition-colors cursor-pointer ${
                        muted
                          ? 'bg-primary text-primary-foreground shadow-ink'
                          : 'bg-card text-foreground shadow-float hover:bg-surface'
                      }`}
                    >
                      {muted
                        ? <MicOff size={24} strokeWidth={2.2} />
                        : <Mic size={24} strokeWidth={2.2} />
                      }
                    </motion.button>

                    {/* End Call */}
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={onClose}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-destructive-deep hover:bg-destructive 
                                 text-white shadow-end 
                                 flex items-center justify-center cursor-pointer"
                    >
                      <Phone size={28} strokeWidth={2.2} className="rotate-[135deg]" />
                    </motion.button>

                    {/* Speaker */}
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSpeakerOn((p) => !p)}
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full 
                        flex items-center justify-center transition-colors cursor-pointer ${
                        speakerOn
                          ? 'bg-primary text-primary-foreground shadow-ink'
                          : 'bg-card text-foreground shadow-float hover:bg-surface'
                      }`}
                    >
                      {speakerOn
                        ? <Volume2 size={24} strokeWidth={2.2} />
                        : <VolumeX size={24} strokeWidth={2.2} />
                      }
                    </motion.button>
                  </>
                )}
              </div>
            </motion.div>

            <audio id="vc-remote-audio" autoPlay />
            <audio id="vc-local-audio" autoPlay muted />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
