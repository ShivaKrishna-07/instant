"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Check,
  CheckCheck,
  ChevronDown,
  ClipboardCheck,
  Globe2,
  Image as ImageIcon,
  Maximize,
  Minimize,
  MessageCircle,
  Mic2,
  MapPinned,
  Pause,
  Phone,
  Play,
  Radio,
  Sparkles,
  Video,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/Logo";

const glide = [0.22, 1, 0.36, 1];

function Reveal({ children, className = "", delay = 0 }) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.62, delay, ease: glide }}
    >
      {children}
    </motion.div>
  );
}

export function SiteHeader({ demo = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  const { status } = useSession();
  const openHref = status === "unauthenticated" ? "/login" : "/chat";

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  const links = [
    { href: demo ? "/#features" : "#features", label: "Features" },
    { href: demo ? "/#video" : "/demo", label: "Product video" },
  ];

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled ? "glass border-border/70" : "border-transparent bg-background/70"
      }`}
    >
      <div className="mx-auto flex h-[68px] w-full max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="Instant home" className="no-underline">
          <Logo size="sm" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[13px] font-semibold text-muted-foreground no-underline transition hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href={openHref}
            className="press inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-[13px] font-bold text-primary-foreground no-underline shadow-ink transition hover:-translate-y-0.5 hover:shadow-lift"
          >
            Open Instant <ArrowUpRight size={15} />
          </Link>
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="press grid size-10 place-items-center rounded-full border border-border bg-card text-foreground md:hidden"
          >
            <ChevronDown className={`transition-transform ${menuOpen ? "rotate-180" : ""}`} size={17} />
          </button>
        </div>
      </div>
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={reducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: glide }}
            className="glass absolute inset-x-3 top-[72px] flex flex-col gap-1 rounded-[22px] border border-border p-3 shadow-lift-soft md:hidden"
            aria-label="Mobile navigation"
          >
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-bold text-foreground no-underline hover:bg-muted"
              >
                {link.label}
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function ChatPreview() {
  const ref = useRef(null);
  const isInView = useInView(ref, { margin: "-30px", once: false });
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(reducedMotion ? 3 : 0);

  useEffect(() => {
    if (!isInView) return undefined;
    if (reducedMotion) return undefined;

    const timer = window.setInterval(() => {
      setStep((current) => (current + 1) % 4);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [isInView, reducedMotion]);

  const lines = [
    "I found a quiet spot by the water.",
    "Friday works. I’ll send you the address.",
    "Perfect. See you there.",
  ];

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[500px]">
      <div className="relative mx-auto w-[min(100%,390px)] rounded-[34px] border border-border/80 bg-card p-3.5 shadow-lift">
        <div className="overflow-hidden rounded-[25px] border border-border/60 bg-background">
          <div className="flex items-center justify-between border-b border-border/70 bg-card px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="relative grid size-10 place-items-center rounded-full bg-brand-soft text-brand">
                <span className="text-[13px] font-extrabold">M</span>
                <span className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-card bg-success" />
              </div>
              <div>
                <p className="text-[14px] font-extrabold tracking-[-0.02em]">Maya</p>
                <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">Online now</p>
              </div>
            </div>
            <span className="grid size-9 place-items-center rounded-full bg-muted text-muted-foreground"><Phone size={16} /></span>
          </div>

          <div className="flex min-h-[348px] flex-col gap-3.5 px-4 py-4">
            <div className="mx-auto rounded-full bg-muted px-3 py-1 text-[10px] font-bold text-muted-foreground">
              TODAY
            </div>
            <AnimatePresence mode="popLayout">
              {lines.slice(0, Math.min(step + 1, lines.length)).map((line, index) => (
                <motion.div
                  key={line}
                  initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.35, delay: reducedMotion ? 0 : index * 0.05, ease: glide }}
                  className={`max-w-[84%] rounded-[18px] px-3.5 py-2.5 ${
                    index === 2 ? "self-end rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-card shadow-card"
                  }`}
                >
                  {index === 0 && <p className="mb-1 text-[10px] font-extrabold text-brand">Maya</p>}
                  <p className="text-[12px] font-semibold leading-relaxed">{line}</p>
                  <div className={`mt-1 flex items-center justify-end gap-1 text-[9px] ${index === 2 ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
                    <span>10:{42 + index}</span>
                    {index === 2 && <CheckCheck size={12} className="text-tick" />}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {step < 2 && (
              <motion.div
                key={`typing-${step}`}
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex w-fit items-center gap-1 rounded-full bg-card px-3 py-2 shadow-card"
              >
                {[0, 1, 2].map((dot) => (
                  <motion.span
                    key={dot}
                    className="size-1.5 rounded-full bg-faint"
                    animate={!reducedMotion && isInView ? { y: [0, -3, 0] } : undefined}
                    transition={!reducedMotion && isInView ? { duration: 0.7, repeat: Infinity, delay: dot * 0.12 } : undefined}
                  />
                ))}
              </motion.div>
            )}
            <AnimatePresence>
              {step === 3 && (
                <motion.div
                  initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.4, ease: glide }}
                  className="mt-auto rounded-[19px] border border-brand/10 bg-card p-3.5 shadow-lift-soft"
                >
                  <div className="mb-2.5 flex items-center gap-2">
                    <span className="grid size-7 place-items-center rounded-[10px] bg-brand-soft text-brand">
                      <Sparkles size={14} />
                    </span>
                    <span className="text-[12px] font-extrabold">While you were away</span>
                    <span className="ml-auto rounded-full bg-muted px-2 py-1 text-[9px] font-bold text-muted-foreground">312 messages</span>
                  </div>
                  <p className="border-t border-border/70 pt-2.5 text-[11px] font-semibold leading-relaxed text-ink-soft">
                    You settled on Friday. Maya shared the address.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2 border-t border-border/70 bg-card px-4 py-3">
            <div className="flex-1 rounded-full bg-muted px-4 py-2 text-[11px] font-medium text-muted-foreground">Message</div>
            <span className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground">
              <ArrowRight size={14} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, description, centered = false }) {
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="mb-4 text-[13px] font-semibold text-brand">{eyebrow}</p>
      <h2 className="text-balance text-[clamp(2.4rem,5vw,4.2rem)] font-semibold leading-[1.02] tracking-[-0.05em]">
        {title}
      </h2>
      {description && <p className="mt-5 text-base font-medium leading-7 text-muted-foreground sm:text-lg">{description}</p>}
    </div>
  );
}

const SMART_FEATURES = [
  { icon: Sparkles, title: "Catch me up", description: "A short summary, with links back to the messages that matter." },
  { icon: AudioLines, title: "Cleaner voice notes", description: "Skip long pauses and get to the point without losing the speaker's words." },
  { icon: Globe2, title: "Live translation", description: "Read messages and call captions in the language you prefer." },
  { icon: ClipboardCheck, title: "Call recaps", description: "Keep the decisions and next steps from a call in the conversation." },
  { icon: MapPinned, title: "Plan cards", description: "Turn a busy thread into one plan everyone can weigh in on." },
  { icon: Radio, title: "Hold to talk", description: "Press and speak when a quick voice message is easier." },
];

function SmartPreview({ active }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false });
  const reducedMotion = useReducedMotion();
  const feature = SMART_FEATURES[active];
  const Icon = feature.icon;
  const waveform = [10, 20, 14, 29, 18, 34, 23, 16, 30, 12, 25, 18, 33, 15, 24, 11, 28, 18, 31, 13];

  return (
    <div ref={ref} className="relative flex min-h-[370px] items-center justify-center overflow-hidden rounded-[28px] border border-border/70 bg-card p-5 shadow-card sm:min-h-[420px] sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={feature.title}
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.32, ease: glide }}
          className="w-full max-w-[440px]"
        >
          <div className="mb-6 flex items-center gap-3 border-b border-border/70 pb-4">
            <span className="grid size-10 place-items-center rounded-[13px] bg-brand-soft text-brand"><Icon size={19} /></span>
            <div>
              <p className="text-[14px] font-extrabold">{feature.title}</p>
              <p className="text-[11px] font-semibold text-muted-foreground">Instant · in the conversation</p>
            </div>
          </div>
          {active === 0 && (
            <div className="flex flex-col gap-3">
              <div className="max-w-[82%] rounded-[17px] rounded-bl-md bg-muted px-4 py-3 text-[13px] font-semibold">Friday works for me. I can pick us up.</div>
              <div className="ml-auto max-w-[82%] rounded-[17px] rounded-br-md bg-primary px-4 py-3 text-[13px] font-semibold text-primary-foreground">Great — I’ll send the location.</div>
              <div className="mt-2 rounded-[18px] border border-brand/20 bg-brand-soft/50 p-4">
                <p className="flex items-center gap-2 text-[12px] font-extrabold"><Sparkles size={14} className="text-brand" /> While you were away</p>
                <p className="mt-2 text-[13px] font-semibold leading-6">You settled on Friday. Maya offered to drive and shared the address.</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-brand">Open the messages <ArrowRight size={12} /></span>
              </div>
            </div>
          )}
          {active === 1 && (
            <div className="rounded-[20px] border border-border/70 bg-background p-5">
              <p className="text-[12px] font-bold text-muted-foreground">VOICE NOTE · MAYA</p>
              <p className="mt-2 text-[15px] font-semibold leading-6">“The entrance is on the west side, just past the little bookshop.”</p>
              <div className="mt-5 flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground"><Play size={15} fill="currentColor" /></span>
                <div className="flex h-10 min-w-0 flex-1 items-center gap-[3px]" aria-label="Voice note waveform">
                  {waveform.map((height, index) => <span key={index} className={`w-[3px] rounded-full ${index < 13 ? "bg-brand" : "bg-wave"}`} style={{ height }} />)}
                </div>
                <span className="text-[11px] font-bold tabular-nums text-muted-foreground">0:28</span>
              </div>
              <p className="mt-3 text-[11px] font-semibold text-success">Background pauses removed</p>
            </div>
          )}
          {active === 2 && (
            <div className="flex flex-col gap-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Message translation</p>
              <div className="max-w-[85%] rounded-[18px] rounded-br-md bg-primary px-4 py-3 text-[14px] font-semibold text-primary-foreground">I’ll meet you outside the station.</div>
              <div className="max-w-[90%] rounded-[18px] rounded-bl-md border border-border bg-background px-4 py-3 text-[14px] font-semibold">
                Te espero afuera de la estación.
                <span className="mt-2 block text-[10px] font-bold text-brand">Translated from English</span>
              </div>
              <p className="text-[11px] font-medium text-muted-foreground">Call captions can be translated, too.</p>
            </div>
          )}
          {active === 3 && (
            <div className="rounded-[20px] border border-border/70 bg-background p-5">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-brand">Call recap</p>
              <p className="mt-2 text-[18px] font-extrabold tracking-[-0.03em]">Friday, 6:00 PM</p>
              <div className="mt-4 flex flex-col gap-3 text-[13px] font-semibold">
                <p className="flex items-center gap-2"><Check size={15} className="text-success" /> Meet outside the station</p>
                <p className="flex items-center gap-2"><Check size={15} className="text-success" /> Maya will drive</p>
                <p className="flex items-center gap-2"><span className="size-[15px] rounded-full border border-border" /> Pick a place for dinner</p>
              </div>
            </div>
          )}
          {active === 4 && (
            <div className="rounded-[20px] border border-border/70 bg-background p-5">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-brand">A plan everyone can answer</p>
              <p className="mt-2 text-[18px] font-extrabold tracking-[-0.03em]">Where should we meet?</p>
              <div className="mt-4 flex flex-col gap-3 text-[12px] font-semibold">
                {["By the water", "The bookshop café", "Near the station"].map((choice, index) => (
                  <div key={choice}>
                    <div className="mb-1 flex justify-between"><span>{choice}</span><span className="tabular-nums text-muted-foreground">{[58, 29, 13][index]}%</span></div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-brand" style={{ width: `${[58, 29, 13][index]}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {active === 5 && (
            <div className="flex flex-col items-center py-4 text-center">
              <p className="text-[12px] font-bold text-muted-foreground">HOLD TO TALK</p>
              <motion.span
                className="relative mt-6 grid size-24 place-items-center rounded-full bg-brand text-white shadow-brand"
                animate={!reducedMotion && isInView ? { scale: [1, 1.04, 1] } : undefined}
                transition={!reducedMotion && isInView ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" } : undefined}
              >
                <Mic2 size={32} />
              </motion.span>
              <div className="mt-6 flex h-10 items-center gap-1" aria-hidden="true">
                {waveform.slice(2, 18).map((height, index) => <span key={index} className="w-1 rounded-full bg-brand/80" style={{ height }} />)}
              </div>
              <p className="mt-3 text-[13px] font-semibold text-muted-foreground">Release to send</p>
            </div>
          )}
          <p className="mt-6 max-w-[38ch] text-[13px] leading-6 text-muted-foreground">{feature.description}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function FeatureShowcase() {
  const [active, setActive] = useState(0);

  return (
    <section id="features" className="scroll-mt-24 py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Conversation, with a little more thought"
            title={<>The essentials stay simple.<br className="hidden sm:block" /> The smart parts stay close.</>}
            description="A clear place for the everyday messages, and a little help when a conversation gets complicated."
          />
        </Reveal>

        <div className="mt-10 grid grid-cols-2 border-y border-border/70 py-5 sm:grid-cols-4">
          {[
            { icon: MessageCircle, label: "Real-time messages" },
            { icon: ImageIcon, label: "Photos in context" },
            { icon: Mic2, label: "Voice notes" },
            { icon: Video, label: "Voice & video calls" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2.5 py-2 text-[12px] font-semibold text-muted-foreground sm:justify-center sm:text-[13px]">
              <Icon size={16} className="shrink-0 text-brand" /> {label}
            </div>
          ))}
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:items-center lg:gap-12">
          <div>
            <p className="text-[13px] font-semibold text-brand">Tools for the moments in between</p>
            <h3 className="mt-3 max-w-[15ch] text-balance text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.05em]">
              A busy thread, made easier to follow.
            </h3>
            <p className="mt-4 max-w-[42ch] text-[15px] leading-7 text-muted-foreground">
              Choose a tool to see how it helps without pulling you out of the conversation.
            </p>
            <div className="mt-7 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
              {SMART_FEATURES.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <button
                    key={feature.title}
                    type="button"
                    aria-pressed={active === index}
                    onClick={() => setActive(index)}
                    className={`flex min-h-[54px] min-w-0 items-center gap-2 rounded-[13px] border px-3 py-2.5 text-left text-[12px] font-bold transition-[background-color,border-color,color] sm:text-[13px] ${
                      active === index
                        ? "border-brand/30 bg-brand-soft/70 text-brand"
                        : "border-border/70 bg-card/50 text-muted-foreground hover:bg-card hover:text-foreground"
                    }`}
                  >
                    <Icon size={16} className="shrink-0" />
                    <span className="min-w-0">{feature.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <SmartPreview active={active} />
        </div>
      </div>
    </section>
  );
}

function clock(seconds) {
  const value = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}`;
}

export function VideoPlayer({ className = "", style }) {
  const box = useRef(null);
  const video = useRef(null);
  const hideTimer = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [full, setFull] = useState(false);
  const [awake, setAwake] = useState(true);
  const showControls = !playing || awake;

  useEffect(() => {
    const element = video.current;
    if (!element) return;

    const syncDuration = () => {
      if (Number.isFinite(element.duration) && element.duration > 0) {
        setDuration(element.duration);
      }
    };

    syncDuration();
    element.addEventListener("loadedmetadata", syncDuration);
    element.addEventListener("durationchange", syncDuration);
    return () => {
      element.removeEventListener("loadedmetadata", syncDuration);
      element.removeEventListener("durationchange", syncDuration);
    };
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => setFull(document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  useEffect(() => () => {
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
  }, []);

  function wakeControls() {
    setAwake(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setAwake(false), 2500);
  }

  function togglePlayback() {
    const element = video.current;
    if (!element) return;
    if (element.paused) {
      element.play().catch((error) => console.error("Could not play the Instant video.", error));
    } else {
      element.pause();
    }
  }

  function seek(value) {
    const element = video.current;
    if (!element) return;
    const nextTime = Math.max(0, Math.min(duration || element.duration || 0, value));
    element.currentTime = nextTime;
    setTime(nextTime);
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch((error) => console.error("Could not exit fullscreen.", error));
    } else if (box.current?.requestFullscreen) {
      box.current.requestFullscreen().catch((error) => console.error("Could not enter fullscreen.", error));
    }
  }

  return (
    <div className={`relative mx-auto w-full ${className}`} style={style}>
      <div
        ref={box}
        onPointerMove={wakeControls}
        onPointerLeave={() => setAwake(false)}
        className={`group relative overflow-hidden rounded-[24px] border border-border/70 bg-black shadow-lift sm:rounded-[30px] ${full ? "grid place-items-center" : ""}`}
      >
        <video
          ref={video}
          className={`w-full rounded-[18px] bg-black object-contain sm:rounded-[23px] ${full ? "h-full" : "aspect-video"}`}
          playsInline
          preload="metadata"
          poster="/media/instant-film-poster.jpg"
          aria-label="Instant product video"
          onClick={togglePlayback}
          onPlay={() => {
            setPlaying(true);
            setStarted(true);
            wakeControls();
          }}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(event) => {
            const element = event.currentTarget;
            if (Number.isFinite(element.duration) && element.duration > 0) {
              setDuration(element.duration);
            }
            setTime(element.currentTime);
          }}
          onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
        >
          <source src="/media/instant-film.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        {!playing && (
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={started ? "Resume video" : "Play video"}
            className="absolute inset-0 grid place-items-center bg-black/5 transition-colors hover:bg-black/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
          >
            <span className="relative grid size-16 place-items-center rounded-[24px] bg-brand text-brand-foreground shadow-brand transition-transform duration-300 group-hover:scale-110 sm:size-20">
              {!started && <span className="absolute inset-0 animate-ping rounded-[24px] bg-brand/40 [animation-duration:2.2s] motion-reduce:animate-none" />}
              <Play size={26} fill="currentColor" className="relative ml-1" />
            </span>
          </button>
        )}
        {started && (
          <div className={`absolute bottom-3 left-1/2 flex w-[min(94%,580px)] -translate-x-1/2 items-center gap-2 rounded-[20px] border border-border/70 bg-card/90 p-2.5 text-foreground shadow-lift-soft backdrop-blur-xl transition-opacity duration-200 sm:bottom-5 sm:gap-3 sm:p-3 ${showControls ? "opacity-100" : "pointer-events-none opacity-0"}`}>
            <button type="button" onClick={togglePlayback} aria-label={playing ? "Pause video" : "Play video"} className="press grid size-10 shrink-0 place-items-center rounded-[14px] bg-brand text-brand-foreground shadow-brand transition hover:brightness-110">
              {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
            </button>
            <span className="min-w-[72px] text-center text-[11px] font-bold tabular-nums text-muted-foreground">{clock(time)} <span className="text-faint">/</span> {clock(duration)}</span>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.05}
              value={time}
              onChange={(event) => seek(Number(event.target.value))}
              aria-label="Seek video"
              className="h-1.5 min-w-0 flex-1 cursor-pointer accent-brand"
            />
            <button type="button" onClick={() => { if (video.current) video.current.muted = !video.current.muted; }} aria-label={muted ? "Turn sound on" : "Mute video"} className="press grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground">
              {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            </button>
            <button type="button" onClick={toggleFullscreen} aria-label={full ? "Exit fullscreen" : "Enter fullscreen"} className="press grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground">
              {full ? <Minimize size={17} /> : <Maximize size={17} />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function VideoSection() {
  const reducedMotion = useReducedMotion();

  return (
    <section id="video" className="scroll-mt-24 py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow="A closer look"
              title={<>A better way to<br className="hidden sm:block" /> stay in the loop.</>}
              description="See how messages, calls, and thoughtful tools fit together."
            />
          </div>
        </Reveal>
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 16 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: glide }}
        >
          <VideoPlayer />
        </motion.div>
      </div>
    </section>
  );
}

function FinalCallToAction({ openHref }) {
  return (
    <section className="px-5 pb-20 sm:px-8 md:pb-28">
      <Reveal className="mx-auto max-w-7xl">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] border border-brand/20 bg-card px-6 py-14 text-center shadow-lift-soft sm:rounded-[42px] sm:px-12 sm:py-20">
          <div className="relative">
            <span className="mx-auto mb-6 grid size-14 place-items-center rounded-[20px] bg-primary text-primary-foreground shadow-ink"><Zap size={24} fill="currentColor" /></span>
            <h2 className="mx-auto max-w-3xl text-balance text-4xl font-extrabold leading-[1.05] tracking-[-0.055em] sm:text-5xl md:text-6xl">
              Good conversations<br className="hidden sm:block" /> bring everyone closer.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base font-medium leading-7 text-muted-foreground">
              Make room for the messages, moments, and people you care about.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href={openHref} className="press inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-extrabold text-primary-foreground no-underline shadow-ink transition hover:-translate-y-0.5 hover:shadow-lift">
                Open Instant <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border/70">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div>
          <Link href="/" className="inline-flex no-underline"><Logo size="sm" /></Link>
          <p className="mt-2 text-xs font-medium text-muted-foreground">Everyone in the loop. Instantly.</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-bold text-muted-foreground" aria-label="Footer navigation">
          <a href="#features" className="text-muted-foreground no-underline hover:text-foreground">Features</a>
          <Link href="/login" className="text-muted-foreground no-underline hover:text-foreground">Login</Link>
        </nav>
        <p className="text-xs font-medium text-muted-foreground">© {new Date().getFullYear()} Instant</p>
      </div>
    </footer>
  );
}

function MarketingPage() {
  const reducedMotion = useReducedMotion();
  const { status } = useSession();
  const openHref = status === "unauthenticated" ? "/login" : "/chat";

  return (
    <div className="instant-landing min-h-screen overflow-hidden">
      <SiteHeader />
      <main>
        <section className="relative mx-auto grid min-h-[calc(100svh-68px)] max-w-7xl items-center gap-12 px-5 pb-16 pt-12 sm:px-8 md:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8">
          <div className="relative z-10 max-w-2xl">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: glide }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand/15 bg-card/70 px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.13em] text-brand shadow-card sm:text-[11px]"
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-30 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-brand" />
              </span>
              The chat app where nobody gets left out
            </motion.div>
            <motion.h1
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.08, ease: glide }}
              className="max-w-[11ch] text-balance text-[clamp(3rem,7.3vw,6.6rem)] font-semibold leading-[0.96] tracking-[-0.06em]"
            >
              Everyone in the loop. <span className="text-brand">Instantly.</span>
            </motion.h1>
            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.17, ease: glide }}
              className="mt-6 max-w-xl text-base font-medium leading-7 text-muted-foreground sm:text-lg sm:leading-8"
            >
              Messages, photos, voice notes, and calls in real time. Catch up in moments, hear clearly, and make plans together.
            </motion.p>
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25, ease: glide }}
              className="mt-8 flex flex-col gap-3 sm:flex-row"
            >
              <Link href={openHref} className="press inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-extrabold text-primary-foreground no-underline shadow-ink transition hover:-translate-y-0.5 hover:shadow-lift">
                Open Instant <ArrowUpRight size={16} />
              </Link>
              <a href="#features" className="press inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-card/80 px-6 text-sm font-extrabold text-foreground no-underline shadow-card transition hover:-translate-y-0.5 hover:shadow-lift-soft">
                Explore the features <ArrowRight size={15} />
              </a>
            </motion.div>
            <p className="mt-6 text-xs font-semibold text-muted-foreground">For the people and moments you want to keep close.</p>
          </div>
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: 20, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.78, delay: 0.12, ease: glide }}
            className="relative z-0 py-4 sm:px-8 lg:py-10"
          >
            <ChatPreview />
          </motion.div>
          <a href="#features" className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.15em] text-muted-foreground no-underline transition hover:text-foreground lg:flex">
            Scroll to explore <ArrowDownRight size={14} />
          </a>
        </section>

        <FeatureShowcase />
        <VideoSection />
        <FinalCallToAction openHref={openHref} />
      </main>
      <SiteFooter />
    </div>
  );
}

export default function LandingPage() {
  return <MarketingPage />;
}

export function DemoPage() {
  const { status } = useSession();
  const openHref = status === "unauthenticated" ? "/login" : "/chat";

  return (
    <div className="instant-landing flex min-h-svh flex-col">
      <SiteHeader demo />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-4 px-5 py-5 sm:gap-5 sm:px-8">
        <div className="text-center">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.17em] text-brand sm:text-[11px]">A closer look at Instant</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.05em] sm:text-4xl">Everyone in the loop.</h1>
        </div>
        <VideoPlayer
          className="max-w-full"
          style={{ width: "min(100%, calc((100svh - 250px) * 16 / 9))" }}
        />
        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <Link href={openHref} className="press inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-extrabold text-primary-foreground no-underline shadow-ink">
            Open Instant <ArrowUpRight size={15} />
          </Link>
          <Link href="/#features" className="press inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-extrabold text-foreground no-underline shadow-card">
            See the features <ArrowRight size={15} />
          </Link>
        </div>
      </main>
    </div>
  );
}
