"use client";

import Image from "next/image";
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
  Headphones,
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
    { href: demo ? "/#video" : "#video", label: "Product video" },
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
            href="/demo"
            className="hidden items-center gap-2 rounded-full px-3 py-2 text-[13px] font-bold text-foreground no-underline transition hover:bg-muted sm:flex"
          >
            <Play size={14} fill="currentColor" />
            Product video
          </Link>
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
            <Link
              href="/demo"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl px-4 py-3 text-sm font-bold text-foreground no-underline hover:bg-muted"
            >
              Product video
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function AvatarStack() {
  return (
    <div className="flex -space-x-2.5" aria-label="Friends in the conversation">
      {[1, 3, 5, 6].map((avatar) => (
        <Image
          key={avatar}
          src={`/avatars/avatar-${avatar}.png`}
          alt=""
          width={31}
          height={31}
          className="size-[31px] rounded-full border-[2.5px] border-card object-cover"
        />
      ))}
      <span className="grid size-[31px] place-items-center rounded-full border-[2.5px] border-card bg-brand-soft text-[9px] font-extrabold text-brand">
        +2
      </span>
    </div>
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
    "I found a place near the beach 🌴",
    "Friday works for me. Who’s booking?",
    "Booked! We’re leaving at six.",
  ];

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[500px]">
      <motion.div
        aria-hidden="true"
        className="absolute -inset-8 rounded-[48px] bg-brand-soft/60 blur-3xl"
        animate={!reducedMotion && isInView ? { opacity: [0.45, 0.8, 0.45], scale: [0.96, 1.04, 0.96] } : undefined}
        transition={!reducedMotion && isInView ? { duration: 8, repeat: Infinity, ease: "easeInOut" } : undefined}
      />
      <motion.div
        className="relative mx-auto w-[min(100%,390px)] rounded-[34px] border border-border/80 bg-card p-3.5 shadow-lift md:-rotate-2"
        animate={!reducedMotion && isInView ? { y: [0, -8, 0] } : undefined}
        transition={!reducedMotion && isInView ? { duration: 7, repeat: Infinity, ease: "easeInOut" } : undefined}
      >
        <div className="overflow-hidden rounded-[25px] border border-border/60 bg-background">
          <div className="flex items-center justify-between border-b border-border/70 bg-card px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-[15px] bg-brand-soft text-brand">
                <MessageCircle size={19} />
              </div>
              <div>
                <p className="text-[14px] font-extrabold tracking-[-0.02em]">Weekend crew</p>
                <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">6 friends · all caught up</p>
              </div>
            </div>
            <AvatarStack />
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
                    Trip’s on for Friday. Maya booked the villa. Arjun will drive.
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
      </motion.div>

      <motion.div
        className="glass absolute -left-2 top-[18%] hidden items-center gap-2 rounded-2xl border border-white/60 px-3.5 py-3 shadow-lift-soft sm:flex md:-left-12"
        animate={!reducedMotion && isInView ? { y: [0, -6, 0] } : undefined}
        transition={!reducedMotion && isInView ? { duration: 5.5, repeat: Infinity, ease: "easeInOut" } : undefined}
      >
        <span className="grid size-8 place-items-center rounded-xl bg-success-soft text-success"><AudioLines size={16} /></span>
        <span className="text-[11px] font-extrabold">Voice note cleaned</span>
        <Check size={13} className="text-success" />
      </motion.div>
      <motion.div
        className="glass absolute -right-1 bottom-[15%] hidden items-center gap-2 rounded-2xl border border-white/60 px-3.5 py-3 shadow-lift-soft sm:flex md:-right-10"
        animate={!reducedMotion && isInView ? { y: [0, 6, 0] } : undefined}
        transition={!reducedMotion && isInView ? { duration: 6.5, repeat: Infinity, ease: "easeInOut" } : undefined}
      >
        <span className="grid size-8 place-items-center rounded-xl bg-brand-soft text-brand"><Globe2 size={16} /></span>
        <span className="text-[11px] font-extrabold">Every voice, understood</span>
      </motion.div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, description, centered = false }) {
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="mb-4 text-[11px] font-extrabold uppercase tracking-[0.17em] text-brand">{eyebrow}</p>
      <h2 className="text-balance text-4xl font-extrabold leading-[1.04] tracking-[-0.05em] sm:text-5xl md:text-[3.6rem]">
        {title}
      </h2>
      {description && <p className="mt-5 text-base font-medium leading-7 text-muted-foreground sm:text-lg">{description}</p>}
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, children, className = "", delay = 0 }) {
  const reducedMotion = useReducedMotion();

  return (
    <Reveal delay={delay} className={className}>
      <motion.article
        whileHover={reducedMotion ? undefined : { y: -4 }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
        className="group relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-[28px] border border-border/70 bg-card p-6 shadow-card transition-shadow hover:shadow-lift-soft sm:p-7"
      >
        <div className="mb-8 grid size-12 place-items-center rounded-[17px] bg-brand-soft text-brand transition-transform duration-300 group-hover:scale-105">
          <Icon size={21} strokeWidth={2.2} />
        </div>
        <div className="relative z-10 mt-auto">
          <h3 className="text-xl font-extrabold tracking-[-0.035em]">{title}</h3>
          <p className="mt-2 max-w-[32ch] text-sm font-medium leading-6 text-muted-foreground">{description}</p>
        </div>
        <div className="pointer-events-none absolute right-5 top-6">{children}</div>
      </motion.article>
    </Reveal>
  );
}

function WaveformBars() {
  const reducedMotion = useReducedMotion();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false });
  const bars = [14, 24, 17, 34, 20, 28, 12, 31, 19, 38, 22, 15, 29, 19, 34, 16, 25, 12, 30, 18, 27, 14, 21, 33];
  return (
    <div ref={ref} className="flex h-12 items-center gap-[3px]" aria-label="Voice note waveform">
      {bars.map((height, index) => (
        <motion.span
          key={`${height}-${index}`}
          className={`w-[3px] rounded-full ${index < 12 ? "bg-brand" : "bg-wave"}`}
          style={{ height }}
          animate={!reducedMotion && isInView ? { scaleY: [0.78, 1, 0.78] } : undefined}
          transition={!reducedMotion && isInView ? { duration: 0.9, delay: index * 0.035, repeat: Infinity, ease: "easeInOut" } : undefined}
        />
      ))}
    </div>
  );
}

function FeatureShowcase() {
  const reducedMotion = useReducedMotion();

  return (
    <section id="features" className="scroll-mt-24 py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="The essentials, done right"
            title={<>Every way to talk.<br className="hidden sm:block" /> All in one place.</>}
            description="The little details that make a conversation feel effortless, whether you’re typing, sending a voice note, or catching up face to face."
          />
        </Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <FeatureCard
            icon={MessageCircle}
            title="Messages that land"
            description="Real-time chat, with read ticks that tell you when it got through."
            delay={0.02}
          >
            <div className="flex flex-col gap-2 pt-2">
              <span className="rounded-2xl rounded-br-md bg-primary px-3 py-2 text-[10px] font-semibold text-primary-foreground shadow-ink">On my way ✨ <CheckCheck size={12} className="ml-1 inline text-tick" /></span>
              <span className="ml-auto rounded-2xl rounded-bl-md bg-muted px-3 py-2 text-[10px] font-semibold">See you soon!</span>
            </div>
          </FeatureCard>
          <FeatureCard
            icon={Mic2}
            title="Voice, made easy"
            description="Send a voice note when a message just won’t do."
            delay={0.08}
          >
            <div className="flex items-center gap-2 rounded-2xl bg-muted/80 px-3 py-2">
              <span className="grid size-7 place-items-center rounded-full bg-primary text-primary-foreground"><Play size={11} fill="currentColor" /></span>
              <WaveformBars />
              <span className="text-[9px] font-bold text-muted-foreground">0:28</span>
            </div>
          </FeatureCard>
          <FeatureCard
            icon={ImageIcon}
            title="Photos, in context"
            description="Share the moments, right where the conversation is happening."
            delay={0.14}
          >
            <div className="relative mt-2 h-[110px] w-[122px] overflow-hidden rounded-[19px] bg-brand-soft">
              <Image src="/media/instant-film-poster.jpg" alt="A frame from the Instant product video" fill sizes="122px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute bottom-2 right-2 rounded-full bg-black/50 px-2 py-1 text-[9px] font-bold text-white backdrop-blur">a little getaway</span>
            </div>
          </FeatureCard>
          <FeatureCard
            icon={Video}
            title="Calls that feel close"
            description="Voice and video calls, straight from your chat."
            delay={0.2}
          >
            <div className="mt-2 w-[128px] rounded-[22px] border border-border bg-muted/70 p-3 text-center">
              <div className="mx-auto mb-2 grid size-12 place-items-center rounded-full bg-brand-soft text-brand"><Phone size={19} /></div>
              <span className="text-[10px] font-extrabold">Maya</span>
              <div className="mt-3 flex justify-center gap-2">
                <span className="grid size-7 place-items-center rounded-full bg-success text-white"><Phone size={11} /></span>
                <span className="grid size-7 place-items-center rounded-full bg-destructive text-white"><Phone size={11} className="rotate-[135deg]" /></span>
              </div>
            </div>
          </FeatureCard>
        </div>
        <Reveal className="mt-16">
          <div className="mb-8 max-w-2xl">
            <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.17em] text-brand">More ways to stay in the loop</p>
            <h3 className="text-balance text-3xl font-extrabold leading-tight tracking-[-0.045em] sm:text-4xl">The smart parts are part of the conversation.</h3>
            <p className="mt-3 text-sm font-medium leading-6 text-muted-foreground sm:text-base">Catch up, hear clearly, understand each other, and turn good ideas into plans.</p>
          </div>
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FeatureCard
            icon={Sparkles}
            title="Catch me up"
            description="Get the moments that matter, with a shortcut to every message."
            delay={0.02}
          >
            <div className="w-[132px] rounded-[17px] border border-border/70 bg-card p-3 shadow-card">
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-extrabold"><Sparkles size={12} className="text-brand" /> While you were away</p>
              <p className="rounded-lg bg-brand-soft/70 px-2 py-1.5 text-[9px] font-semibold leading-relaxed text-foreground">Trip’s on for Friday. <span className="text-brand">↗ message</span></p>
            </div>
          </FeatureCard>
          <FeatureCard
            icon={AudioLines}
            title="Cleaner voice notes"
            description="Skip the pauses. Hear the heart of every voice note."
            delay={0.07}
          >
            <div className="w-[140px] rounded-[17px] border border-border/70 bg-card p-3 shadow-card">
              <div className="flex items-center gap-2">
                <span className="grid size-7 place-items-center rounded-full bg-success-soft text-success"><Play size={11} fill="currentColor" /></span>
                <WaveformBars />
              </div>
              <p className="mt-2 flex items-center gap-1 text-[9px] font-extrabold text-success"><Check size={11} /> Cleaned · 0:28</p>
            </div>
          </FeatureCard>
          <FeatureCard
            icon={Globe2}
            title="Live translation"
            description="Share messages and call captions in the language that feels like yours."
            delay={0.12}
          >
            <div className="flex w-[140px] flex-col gap-2 pt-1">
              <span className="rounded-xl rounded-br-sm bg-primary px-2.5 py-2 text-[9px] font-semibold text-primary-foreground">See you there!</span>
              <span className="rounded-xl rounded-bl-sm bg-brand-soft px-2.5 py-2 text-[9px] font-semibold text-foreground">¡Nos vemos allí! <span className="mt-1 block text-[8px] font-bold text-brand">Translated from English</span></span>
            </div>
          </FeatureCard>
          <FeatureCard
            icon={ClipboardCheck}
            title="Call recaps"
            description="Leave every call with the plan and who’s taking care of what."
            delay={0.02}
          >
            <div className="w-[136px] rounded-[17px] border border-border/70 bg-card p-3 shadow-card">
              <p className="mb-2 text-[9px] font-extrabold uppercase tracking-wider text-brand">The plan</p>
              <p className="text-[9px] font-bold">Head out Friday at six</p>
              <p className="mt-2 flex items-center gap-1 text-[9px] font-semibold text-muted-foreground"><Check size={11} className="text-success" /> Maya brings the keys</p>
            </div>
          </FeatureCard>
          <FeatureCard
            icon={MapPinned}
            title="Plan cards"
            description="Turn the back-and-forth into one plan everyone can vote on."
            delay={0.07}
          >
            <div className="w-[140px] rounded-[17px] border border-border/70 bg-card p-3 shadow-card">
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-extrabold"><MapPinned size={12} className="text-brand" /> Goa weekend</p>
              <p className="text-[9px] font-semibold">14–16 March</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><span className="block h-full w-3/4 rounded-full bg-brand" /></div>
              <p className="mt-1.5 text-[8px] font-bold text-muted-foreground">4 friends voted</p>
            </div>
          </FeatureCard>
          <FeatureCard
            icon={Radio}
            title="Hold to talk"
            description="Press, talk, and let your friends hear you as you speak."
            delay={0.12}
          >
            <div className="relative mr-5 mt-2 grid size-[78px] place-items-center">
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-brand/25"
                animate={reducedMotion ? undefined : { scale: [0.85, 1.2], opacity: [0.5, 0] }}
                transition={reducedMotion ? undefined : { duration: 1.8, repeat: Infinity, ease: "easeOut" }}
              />
              <span className="grid size-14 place-items-center rounded-full bg-brand text-white shadow-brand"><Mic2 size={22} /></span>
            </div>
          </FeatureCard>
        </div>
        <Reveal delay={0.1} className="mt-6">
          <div className="flex flex-col gap-4 rounded-[26px] border border-border/70 bg-card/75 p-5 shadow-card sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div>
              <p className="font-extrabold tracking-[-0.02em]">Calls connect directly</p>
              <p className="mt-1 text-sm font-medium text-muted-foreground">The server handles call setup, not the audio between devices.</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
              <span className="grid size-8 place-items-center rounded-full bg-success-soft text-success"><Headphones size={15} /></span>
              Peer-to-peer calls
            </div>
          </div>
        </Reveal>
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
      <div aria-hidden="true" className="absolute -inset-5 rounded-[34px] bg-brand-soft/70 blur-2xl" />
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
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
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
              description="See how Instant keeps conversations moving."
            />
            <Link href="/demo" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-border bg-card px-5 py-3 text-sm font-extrabold text-foreground no-underline shadow-card transition hover:-translate-y-0.5 hover:shadow-lift-soft">
              Watch the product video <ArrowRight size={16} />
            </Link>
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
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false });
  const reducedMotion = useReducedMotion();

  return (
    <section className="px-5 pb-20 sm:px-8 md:pb-28">
      <Reveal className="mx-auto max-w-7xl">
        <div className="instant-landing relative mx-auto max-w-7xl overflow-hidden rounded-[32px] border border-border/70 px-6 py-14 text-center shadow-lift-soft sm:rounded-[42px] sm:px-12 sm:py-20">
          <motion.div
            ref={ref}
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 size-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-soft/60 blur-[90px]"
            animate={!reducedMotion && isInView ? { opacity: [0.45, 0.75, 0.45], scale: [0.96, 1.05, 0.96] } : undefined}
            transition={!reducedMotion && isInView ? { duration: 8, repeat: Infinity, ease: "easeInOut" } : undefined}
          />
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
              <Link href="/demo" className="press inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-card/85 px-6 text-sm font-extrabold text-foreground no-underline shadow-card transition hover:-translate-y-0.5 hover:shadow-lift-soft">
                <Play size={14} fill="currentColor" /> Product video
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
          <Link href="/demo" className="text-muted-foreground no-underline hover:text-foreground">Product video</Link>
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
              className="max-w-[12ch] text-balance text-[clamp(3.45rem,8vw,7.15rem)] font-extrabold leading-[0.96] tracking-[-0.065em]"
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
              <Link href="/demo" className="press inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-card/80 px-6 text-sm font-extrabold text-foreground no-underline shadow-card transition hover:-translate-y-0.5 hover:shadow-lift-soft">
                <Play size={14} fill="currentColor" /> Watch the product video
              </Link>
            </motion.div>
            <div className="mt-9 flex items-center gap-3 text-xs font-semibold text-muted-foreground">
              <AvatarStack />
              <span>Good conversations, with your people.</span>
            </div>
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

        <div className="border-y border-border/60 bg-card/55 py-4">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-7 gap-y-3 px-5 text-[11px] font-bold text-muted-foreground sm:gap-x-10 sm:px-8">
            <span className="inline-flex items-center gap-2"><MessageCircle size={14} className="text-brand" /> Real-time messages</span>
            <span className="inline-flex items-center gap-2"><Mic2 size={14} className="text-brand" /> Voice notes</span>
            <span className="inline-flex items-center gap-2"><Phone size={14} className="text-brand" /> Voice & video calls</span>
            <span className="inline-flex items-center gap-2"><CheckCheck size={14} className="text-brand" /> Read ticks</span>
          </div>
        </div>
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
