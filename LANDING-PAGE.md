# Instant: the landing page and /demo, a build guide

This is the full plan for Instant's landing page and its `/demo` page. Any developer or AI agent should be able to build it from this file alone. Both pages live **inside this app** (`client/`), in the same Next.js project and deploy. Nothing goes in a separate repo.

## Current landing-page scope

The original blueprint below describes a full 12-section experience. The current implementation intentionally keeps the page focused, per the owner's request: a live-chat hero, a compact product showcase, a clearly labelled "in the works" preview, the film, and a final call to action. `/` is always the public landing page, `/chat` is the signed-in chat, and `/demo` is a public, viewport-fitted film page. Existing signed-in users are sent straight to `/chat`; new users still complete `/onboarding`. Keep future changes within this shorter section count unless the owner asks to expand it; roadmap ideas must remain clearly marked as not yet available.

The bar is high: a landing page that looks designed by a top product studio, not a template. Every section has a live, animated piece of the product instead of a screenshot.

## 1. What's already here

- **Stack:** Next.js 16 (JS/JSX) in `client/`, Tailwind v4 (`@theme` tokens in `client/src/app/globals.css`, no tailwind config), shadcn-style components (Radix + cva) in `client/src/components/ui/`, **framer-motion**, lucide-react and react-icons, Inter through `next/font`.
- **Design tokens**, all in `client/src/app/globals.css`, from the restyle that matched the pitch video. Use only these; never hard-code a colour.
  - Colours:
    - page `#F6F7F9` (soft grey), cards white;
    - ink `#171717` (primary, buttons, sent bubbles);
    - one blue accent `#3F5BFF` (`brand`, `brand-soft`);
    - read-tick blue, call green, call red.
  - Radii: `bubble`, `card`, `sheet`.
  - Shadows: `lift`, `lift-soft`, `card`, `float`, `ink`, `brand`, `end`, `accept`.
  - Animations: `rise`, `pop`, `shimmer`, plus easing curves.
  - Helper classes:
    - `.canvas`: the video's page, with two faint lights and a dot grid;
    - `.glass`: frosted panel;
    - `.shimmer`: loading sheen;
    - `.press`: springy tap.
  - A full `.dark` token set exists. The landing is designed light-first but must look right in dark too.
- **The film:** the investor pitch video is already in the repo.
  - `client/public/media/instant-film.mp4`: about 14 MB, web-ready, 1920×1080, about 70 s.
  - `client/public/media/instant-film-poster.jpg`: its first frame.
- **Real product today:**
  - real-time 1:1 chat with read ticks (sent, delivered, read);
  - photos;
  - voice notes;
  - peer-to-peer voice and video calls (WebRTC with Socket.IO signalling);
  - contacts and search;
  - profile and onboarding.

  Login is at `/login`. `/` is the chat app today.
- **New features to showcase.** They aren't built yet, but the owner wants them on the landing page; see `FEATURES-TO-BUILD.md`:
  - Catch me up;
  - Clean voice notes;
  - Live translation;
  - Call recaps;
  - Plan cards;
  - Hold to talk.

## 2. Look and feel

- **Light and airy.** Use the `.canvas` background (soft grey, two big blurred lights in brand-soft and a warm tint, a faint dot grid), white floating cards with the `float` and `lift` shadows, ink-black type, and blue used only for the one thing that matters in each moment.
- **No dark canvases, no violet or neon glows, no gradient text soup.** The owner dislikes that look.
- **Type:**
  - Headlines in Inter 800, tracking −0.045em, line-height 1.02–1.05, very large: `text-5xl` on phone, up to `text-7xl`/`text-8xl` on desktop, with `text-balance`.
  - Eyebrows: 12–13px, 800 weight, tracking 0.14em, uppercase, in `brand`.
  - Body: 17–19px in a muted ink.
- **Rhythm:**
  - sections at `py-24 md:py-32`;
  - content capped at `max-w-6xl`;
  - one idea per section;
  - alternating layouts (centred, split left, split right, full-bleed band) so it never reads like slides.
- **Copy voice:** plain, short and punchy, the same voice as the film (lines below). Never invent stats, user counts, logos or testimonials.

## 3. Motion rules

- framer-motion everywhere:
  - `whileInView` with `viewport={{ once: true, margin: "-80px" }}`;
  - entrances rise 16–24px and fade in over 0.5–0.7 s with ease `[0.22, 1, 0.36, 1]`;
  - children stagger by 0.06–0.08 s.
- Springs for anything physical (bubbles landing, chips popping, buttons pressing): `type: "spring", stiffness: 380–500, damping: 28–34`.
- Mockups play a short loop **only while on screen**. Use `useInView`, pause off screen, and restart from the beginning each time they come back.
- Hover: cards lift 2–4px and the shadow grows. Press: scale 0.97 (`.press`).
- Respect `prefers-reduced-motion`: show the final state with no loops.
- No layout shift: every mockup has a fixed aspect box.
- Media is lazy, and the video uses `preload="metadata"` with the poster.

## 4. Shared building blocks

Put these in `client/src/components/landing/`.

| Component | What it is |
|---|---|
| `Reveal` | A wrapper: rise and fade when scrolled into view, with optional `delay` and `stagger` for children |
| `SectionHead` | Eyebrow, headline (with one word in `brand`) and a sub-line, centred or left |
| `Phone` | An iPhone-like frame (rounded 44px, thin bezel, notch pill, `lift` shadow) that holds a live chat UI |
| `ChatBubble` | Reuse the app's bubble styles (tail corner, time and ticks floated inside). Incoming is white, outgoing is ink. Lands with a spring. |
| `TypingDots` | Three dots bouncing in sequence |
| `Ticks` | A single grey tick, then a double grey tick, then a double blue tick, animated on a timer |
| `Avatar` | Reuse `common/Avatar`. The six avatars used in the film are in the app's public folder |
| `Waveform` | Bars from a fixed seed array (never `Math.random`), with a playhead sweep |
| `FloatingChip` | A small white pill (icon and text) that drifts slowly (y ±6px, 6–8 s loop) with mouse parallax on desktop |
| `Marquee` | An infinite horizontal strip; pauses on hover and fades its edges with a mask |
| `VideoPlayer` | A custom player: a big round play button over the poster, then a slim control bar (play/pause, seek, time, mute, full screen). The frame is rounded 24–28px with a `lift` shadow, a thin ring, and a soft blurred brand/warm halo behind it. |
| `Faq` | An accordion; the chevron rotates and the height animates |
| `SiteHeader` | Sticky. Transparent at the top, then `.glass` with a hairline border after 12px of scroll |

## 5. The landing page, section by section

Route: `/`, public. See Routing in §7.

1. **Header (`SiteHeader`).**
   - Left: the Instant logo.
   - Centre (desktop): Features · How it works · Film · FAQ, as smooth-scroll anchors.
   - Right: a "Watch the film" text link to `/demo`, and an "Open Instant" ink pill button to `/login`, or the app if signed in.
   - Mobile: a menu button opens a glass sheet.

2. **Hero.**
   - Left column:
     - eyebrow "THE CHAT APP WHERE NOBODY GETS LEFT OUT";
     - headline "Everyone in the loop. **Instantly.**" (that word in `brand`);
     - sub "Messages, photos, voice notes and calls in real time, plus the smart parts that catch you up, clean up and translate.";
     - CTAs "Open Instant" (ink) and "Watch the 70-second film" (outline, play icon, links to `/demo`).
   - Right: the **live hero phone**, a group chat ("Goa trip 🌴", 5 avatars) that plays this loop:
     1. messages rise in one by one with typing dots before each;
     2. the ticks on the sent message go grey, then double, then blue;
     3. a red "300 unread" badge pulses;
     4. a **Catch me up** button presses itself, and the 300 messages compress, the list scaling down and blurring;
     5. a white card shows 3 summary lines, each with a tiny "↗ message" link.
   - Around the phone, 3 `FloatingChip`s: "🎙 Voice note cleaned · 0:42 → 0:28", "🌐 Translated to Spanish", "📞 Call recap ready".
   - Background: `.canvas` lights, slowly drifting (20 s loop).

3. **The problem**, a short band (centred, big type). Four cards arrive one at a time on scroll, slightly rotated and stacked like notifications:
   - "300 unread messages";
   - "A four-minute voice note";
   - "A call you missed";
   - "A friend who only speaks Spanish".

   Then the headline animates word by word: "In every group chat, **someone gets left behind.**"

4. **Capability marquee:**
   - Real-time messages · Read ticks · Photos · Voice notes · Voice & video calls · Catch me up · Clean voice notes · Live translation · Call recaps · Plan cards · Hold to talk.
   - Two rows moving in opposite directions, each item a white pill with an icon.

5. **The basics, done right.** A bento grid of 4 tiles (2×2 on desktop, stacked on mobile), each a live mini demo:
   - **Real-time messages:** two bubbles ping-pong with delivery ticks.
   - **Photos:** a photo bubble loads with the shimmer, then sharpens.
   - **Voice notes:** the waveform plays with a moving playhead and a speed chip (1× → 1.5×).
   - **Voice & video calls:** a call card with avatars, a pulsing green ring, and mute and end buttons. Label it "Peer-to-peer: calls go straight between devices."

6. **The smart parts**, a sticky scroll story (the centrepiece).
   - Desktop: the left column scrolls through 6 feature blocks while the right column holds one sticky `Phone` whose screen **morphs** to the active feature. Use `AnimatePresence` with a crossfade and a 12px slide.
   - Each block has an icon chip, a title, two lines of copy (from the film) and a small "how it works" line.
   - The active block is full opacity; the others drop to 35%.
   - A thin progress rail on the left fills as you scroll.
   - Mobile: each block stacks with its own phone.

   The six blocks:

   | Feature | Copy | What the phone shows |
   |---|---|---|
   | Catch me up | "Been away? Tap catch me up. Three hundred messages become three lines, each linked to the real message." | The compress animation from the hero, then tapping a line scrolls to and highlights the real message (yellow-ish flash in `brand-soft`) |
   | Clean voice notes | "Voice notes clean themselves. The pauses and the background noise are gone, with a one-line summary on top." | A long waveform with grey gaps. The gaps collapse (bars slide together) while noise dots fade out, the timer counts 0:42 → 0:28, and the summary line types in above |
   | Live translation | "Write in English. Your friend reads it in Spanish. Even calls get live translated captions." | An outgoing English bubble flips in 3D (rotateY) into the Spanish version on the friend's side with a small "Translated from English" label; then a mini call view with captions appearing word by word |
   | Call recap | "When a call ends, the plan and who does what land right in the chat." | The call ends (red button press, then the screen shrinks), and a recap card slides into the chat: "Plan" plus 3 checklist rows, each with an owner avatar; the checkmarks tick one by one |
   | Plan cards | "Planning a trip? Instant turns fifty messages into one plan everyone can vote on." | A fast-scrolling pile of messages is sucked into one card ("Goa · 12–15 Jan · ₹8k each"), then voters' avatars stack in and the vote bars grow with springs |
   | Hold to talk | "And for quick moments, just hold and talk. Like a walkie-talkie." | A big round button is pressed (scale 0.92), ripple rings pulse out, a live waveform runs, a "Release to send" hint shows, and on release a voice bubble lands |

7. **How it works**, 3 steps in a row, joined by an animated dashed line that draws on scroll (`pathLength`):
   1. "Sign in." (Google or email, whatever the app uses)
   2. "Find your people."
   3. "Talk, your way: text, voice, calls."

   Each step is a white card with a number badge and a tiny illustration.

8. **The film.**
   - Eyebrow "SEE IT IN 70 SECONDS", headline "Everyone in the loop."
   - The `VideoPlayer` with `client/public/media/instant-film.mp4` and its poster, inside a halo frame.
   - The frame scales gently from 0.94 to 1 as it scrolls in.

9. **Built for trust.** A row of 3 small cards:
   - "Calls are peer-to-peer";
   - "You choose what's shared";
   - "Read ticks you can trust".

   Keep the claims true to the code (see INTERVIEW.md for what's real).

10. **FAQ**, 6–8 real questions, for example:
    - Is it free?
    - Do calls work on any network?
    - Which languages does translation support? (Mark this one as coming.)
    - Where are my messages stored?
    - Can I use it on desktop?

11. **Final CTA band.**
    - A big centred white card on the canvas.
    - Headline "Instant. **Everyone in the loop.**"
    - Buttons "Open Instant" and "Watch the film".
    - Floating chips orbit slowly around it.

12. **Footer:** logo, a one-line tagline, links (Features, Film, FAQ, GitHub, Login), © year.

## 6. /demo (public)

The link to share. It has one job: play the film.

- **On load the video must be centred on screen and fully visible, with no scrolling,** at 1366×768, 1440×900, 1920×1080 and on phones.
- Layout: a `min-h-[100svh]` flex column, centred, with the header at the top.
  - Above the video: only a small eyebrow, "INSTANT IN 70 SECONDS", and a one-line title at most.
  - Size the video from the viewport, for example `width: min(100%, calc((100svh - 200px) * 16 / 9))`. Tune the 200px to the real header and title height.
  - Below it, reachable by scrolling: "Open Instant" and "See the features" buttons, linking to `/#features`.
- Background: the `.canvas` lights. The player frame has the halo.
- Add metadata: a title, a description, and an Open Graph image using the poster.

## 7. Routing (don't break the app)

- `/` always shows the public landing page, whether signed in or signed out.
- `/chat` contains the chat app and requires a signed-in user. Send signed-out visitors to `/login`.
- `/login` sends existing signed-in users to `/chat`; new users continue through `/onboarding`, which sends them to `/chat` when setup is complete.
- `/demo` is public and never redirects.
- "Open Instant" goes to `/login` when signed out and directly to `/chat` when signed in.

## 8. Done when

- The current short scope is complete: hero, product showcase, "in the works" preview, film, final call to action, and footer. The longer section-by-section blueprint above is optional future work unless requested.
- It works at 375px, 768px, 1366px and 1920px, in light and dark mode, with reduced motion on and off.
- `/demo` shows the whole video centred with no scrolling at the sizes in §6.
- Lighthouse performance is 90+ on desktop, with no layout shift from mockups or the video.
- `npm run lint` and `npm run build` pass in `client/`. When editing class names, never use `sed` or regex replacements that contain `&`: that broke a Tailwind class in another project and failed its deploy.
