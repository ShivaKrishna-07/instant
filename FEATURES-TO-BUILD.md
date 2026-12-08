# Features to build

> Temporary build plan. When every feature below is built, delete this file and the Roadmap line in README.md that links to it.

Six features, all aimed at one problem: in a busy chat, someone always gets left behind.

1. [Catch me up](#1-catch-me-up): 300 unread messages become 3 lines, each linked to the real message.
2. [Clean voice notes](#2-clean-voice-notes): pauses and noise removed, with a one-line summary.
3. [Live translation](#3-live-translation): messages, plus translated captions on calls.
4. [Call recaps](#4-call-recaps): the plan and who does what, posted to the chat after a call.
5. [Plan cards](#5-plan-cards): a long planning thread becomes one plan everyone votes on.
6. [Hold-to-talk](#6-hold-to-talk): walkie-talkie voice.

**Design reference.** The pitch video (`Instant-Pitch-Video.mp4`) shows each feature working. Its scenes are in `C:\Users\shiva\Documents\motionkit\src\projects\instant\scenes\` (`CatchUp.tsx`, `VoiceNotes.tsx`, `Translate.tsx`, `Recap.tsx`, `Plans.tsx`, `Talk.tsx`), with the shared pieces (`Pill`, `Bubble`, `CallWindow`, `Finger`, `Grow`, `waveBars`) in `ui.tsx`. The film's colours already match `client/src/app/globals.css`, so the UI notes below use the app's own tokens. Read a scene before building its feature: the sizes, springs and timings in it are the target.

**Note:** every scene is a group chat ("Weekend Crew": Maya, Leo, Sofía, Arjun, Zoe, Kai). Instant is one-to-one today, so groups are part of the groundwork. Each feature still works in a one-to-one chat.

---

## 0. Groundwork (build this first)

### 0.1 Real migrations

`server/src/db/schema.sql` is an old draft (only `users`, with UUID ids) and `server/generated/prisma` is unused. Add `node-pg-migrate`, write a first migration that matches the live `users` and `messages` tables exactly (integer ids), then delete `schema.sql`, `generated/prisma` and the empty `utils/PrismaClient.js`. Every table below is a new migration.

### 0.2 Conversations and groups

```sql
conversations (id SERIAL PK, kind TEXT CHECK (kind IN ('direct','group')), title TEXT, avatar TEXT,
               created_by INT REFERENCES users, created_at TIMESTAMPTZ DEFAULT now())
conversation_members (conversation_id INT REFERENCES conversations ON DELETE CASCADE,
                      user_id INT REFERENCES users, role TEXT DEFAULT 'member',
                      last_read_message_id INT, translate BOOLEAN DEFAULT true,
                      joined_at TIMESTAMPTZ DEFAULT now(), PRIMARY KEY (conversation_id, user_id))
messages + conversation_id INT REFERENCES conversations   -- backfill one 'direct' conversation per pair
CREATE INDEX ON messages (conversation_id, created_at DESC, id DESC);
```

- Replace `GET /api/messages/get-messages/:from/:to` with `GET /api/conversations/:id/messages?before=<id>&limit=50` (newest first, keyset pagination), and rewrite `getConversationsForUser` on top of `conversations`.
- UI: the Plus button in `ChatList.jsx` gets "New chat" and "New group" (name, avatar from the existing avatar library, pick members from `ContactsList`). Fill the empty `ChatGroupContainer.jsx`. Group bubbles show the sender's name above incoming messages (the scene's `Bubble from="Maya"`), and the header shows member names instead of "Online".

### 0.3 Socket auth and rooms

- `io.use` checks `socket.handshake.auth.token` the same way `AuthMiddleware.js` does (cache Google `tokeninfo` results per token until they expire), then sets `socket.data.userId`. The client passes `auth: (cb) => cb({ token })` so reconnects send a fresh token.
- On connection: `socket.join("user:" + id)` and `socket.join("conv:" + c)` for each conversation. Delete `global.onlineUsers` and `global.chatSocket`; presence comes from the user room's size.
- Move every emit to the server, right after the save: a small `server/src/realtime.js` holds `io` and exports `emitToConversation(id, event, data)` and `emitToUser(id, event, data)`, so controllers don't import `index.js`. The client stops emitting `send-msg`.
- Controllers take the user from `req.user` (look the user up once in the middleware), never from `from` in the body.
- Fix while here: `msg-receive` in `Main.jsx` must add a message only to the open conversation and bump the unread count of the others, and `List.jsx` must update live.

### 0.4 Read state per member

`conversation_members.last_read_message_id` replaces per-message `read`. `POST /api/conversations/:id/read { uptoMessageId }` moves it forward and emits `messages-read { conversationId, userId, uptoMessageId }` to the room. A message shows blue ticks when every other member has read past it, so ticks turn blue live. Catch me up depends on this.

### 0.5 Message `meta` and new types

Add `messages.meta JSONB NOT NULL DEFAULT '{}'` and `messages.transcript TEXT`. New `type` values: `call`, `recap`, `plan`. Add one reducer case, `PATCH_MESSAGE` (merge a patch into the message with that id), and one server event, `message-updated { conversationId, messageId, patch }`. Several features below change a message after it is sent; they all use this pair.

### 0.6 The AI module

One folder, `server/src/ai/`, is the only place that talks to AI and speech vendors. Keys live in `server/.env` (`ANTHROPIC_API_KEY`, `DEEPGRAM_API_KEY`) and never reach the browser.

```js
// server/src/ai/claude.js
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { logUsage } from "./usage.js";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY

export async function askForJson({ feature, userId, system, prompt, schema, effort = "low" }) {
  const res = await client.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    system,
    messages: [{ role: "user", content: prompt }],
    output_config: { effort, format: zodOutputFormat(schema) },
  });
  await logUsage({ feature, userId, usage: res.usage });
  if (res.stop_reason === "refusal" || !res.parsed_output) {
    throw new Error(`Claude could not answer (${feature}, ${res.stop_reason})`);
  }
  return res.parsed_output;
}
```

- **Model.** `claude-opus-5-5` at `effort: "low"` by default: these are short jobs with clear rules. `claude-haiku-5-5` costs about 1/40 as much ($0.10 / $0.50 per million input / output tokens, against $4 / $20) and answers faster. It is worth measuring for the high-volume paths (message translation and call captions); pick per feature from a sample of real chats, not by guess. Prices are from Anthropic's list in late 2026; check them before launch.
- **Structured output.** Every prompt below has a zod schema. Validate ids the model returns against the ids you sent; drop anything that doesn't match.
- **Speech.** `server/src/ai/speech.js` wraps Deepgram (`@deepgram/sdk`): file transcription with word timestamps for voice notes, and live streaming with interim results for calls. One vendor covers both. If no audio should leave the server, whisper.cpp can replace it for voice notes, but not for live captions.
- **Usage and limits.** `ai_usage (id, user_id, feature, model, input_tokens, output_tokens, audio_seconds, cost_usd, created_at)`. Daily limits per user live in `server/src/config/ai-limits.js` (for example 20 catch-ups, 20 plan drafts, 30 minutes of voice-note cleaning, 120 minutes of captions or recaps). Over the limit returns `429` with a plain message the UI shows.
- **Flags.** `server/src/config/features.js` turns each feature on or off, so one can be switched off without a deploy of the client.

### 0.7 Background jobs

Cleaning a voice note or writing a recap takes seconds, so it runs after the HTTP response. Use `p-queue` (concurrency 2) in the server process. Each job stores its status in `meta` (`pending`, `done`, `skipped`, `failed`), and on start-up the server re-queues anything left `pending` for more than a minute. Move to BullMQ and Redis only when there is more than one server.

### 0.8 Shared UI pieces and tokens

- `components/ui/pill.jsx`: a `cva` pill like `button.jsx`, with the film's tones: `light` (`bg-card shadow-lift-soft`), `ink` (`bg-primary text-primary-foreground shadow-ink`), `brand` (`bg-brand text-brand-foreground shadow-brand`), `success` (`bg-success-soft text-success`), `soft` (`bg-brand-soft text-brand-deep`).
- `components/ui/icon-tile.jsx`: the square icon tile every AI card uses: `grid place-items-center rounded-[18px] bg-brand-soft text-brand-deep`, sizes 32 / 44 / 56 px.
- `components/ui/sheet.jsx`: a bottom sheet inside the chat card: `rounded-t-sheet bg-card shadow-lift`, a 44×5 px handle (`bg-border rounded-full`), framer-motion `drag="y"` to swipe it down.
- `lib/motion.js`: one place for motion values, taken from the scenes: `GLIDE = [0.22, 1, 0.36, 1]` (already used across the app), `SHEET = { type: "spring", stiffness: 160, damping: 18 }`, `POP = { type: "spring", stiffness: 220, damping: 12 }`, `TICK = { type: "spring", stiffness: 260, damping: 11 }`. Every animated component calls `useReducedMotion()` and falls back to a plain fade.
- New tokens in `globals.css` (`@theme`, with dark values in `.dark`): `--color-highlight: #fde047` and `--color-highlight-ring: rgba(234, 179, 8, 0.5)` (the yellow that search already hard-codes in `ChatContainer.jsx` as `bg-[#fde047]`), `--color-warn-soft: #fef9c3`, `--color-warn: #a16207`, `--color-destructive-soft: #fdecec`. Then switch the search highlight to `bg-highlight`.

---

## 1. Catch me up

**What the user gets:** after time away, one tap turns hundreds of unread messages into the 3 things that matter, each with a link that jumps to the real message.

Scene: `CatchUp.tsx`.

### The UI

**Components** (`client/src/components/Chat/CatchUp/`)

- `UnreadPill`: top centre of the message list, `bg-primary text-primary-foreground rounded-full px-4 py-2 text-sm font-extrabold tabular-nums` with an `ArrowDown` icon: "312 unread". Tap scrolls to the first unread message. It sits at `z-40`, above the sticky date headers (`z-30`).
- `CatchUpButton`: centred just above `MessageBar`, `bg-brand text-brand-foreground shadow-brand rounded-full px-6 py-3.5 font-extrabold` with a `Sparkles` icon: "Catch me up". Shown only when the chat has 20 or more unread messages.
- `CatchUpSheet` (built on `sheet.jsx`): header with `Sparkles` in `text-brand` and "Catch me up" (`text-xl font-extrabold tracking-[-0.03em]`), a subtitle "312 messages · 3 lines" (`text-sm font-semibold text-muted-foreground`), the lines, and a footer with "Mark all as read" (`variant="ghost"`) and "Close".
- `CatchUpLine`: a `rounded-card bg-card shadow-card p-4 flex gap-4` row with an `IconTile` (44 px), the line (`text-[17px] font-bold tracking-[-0.01em]`) and a "Jump to message" chip under it: `bg-muted text-ink-soft rounded-full pl-1 pr-3 py-1 text-[13px] font-bold` with the author's avatar (24 px) and `ArrowUpRight`.
- Icons by line kind, as in the scene: `date` CalendarDays, `stay` Home, `travel` Plane, `place` MapPin, `money` Wallet, `ask` MessageCircleQuestion, `decision` CheckCircle2, `info` Info.
- `useJumpToMessage(conversationId)`: loads the message if it isn't in memory, scrolls to it and lights it up.

**States**

- Loading: the sheet rises at once with three `.shimmer` rows (`h-[34px] rounded-[10px] bg-muted`) and "Reading 312 messages…"; the button is disabled.
- Ready: lines fill in one by one.
- Nothing important: a `Check` icon and "Nothing big, mostly chatter.", with "Mark all as read".
- Error: "Couldn't catch you up right now." and a Retry button (`variant="outline"`). Over the daily limit: "You've used today's catch-ups."
- Under 20 unread: no button, only the unread pill.

**Motion** (framer-motion)

- The button pops in with `POP` and breathes: its `boxShadow` animates between `0 0 0 0px` and `0 0 0 6px` of the brand colour at 15%, 1.4 s, on repeat. `whileTap={{ scale: 0.92 }}`.
- On tap, the unread bubbles on screen fold away towards the button: `scaleY: 0, y: 40, opacity: 0` with `transformOrigin: "50% 100%"`, newest first, 12 ms apart. Only bubbles in view animate (at most about 15). The unread number counts down to 0 with framer-motion's `animate()` in a `tabular-nums` span.
- The sheet slides up with `SHEET`. Lines cross-fade from shimmer to text, 90 ms apart, rising 12 px.
- Jump: the pressed chip turns `bg-brand text-brand-foreground` and squeezes to 0.94; the sheet slides away, the folded bubbles unfold, the list scrolls smoothly to the message, and the message glows: `bg-highlight/75` with a `0 0 0 3px var(--color-highlight-ring)` ring for 1.6 s, then fades. A "Back to latest" pill (`ArrowDown`) appears at the bottom while you are away from the newest message.

### How it works

**API**

- `POST /api/conversations/:id/catch-up` → `{ lines: [{ text, kind, messageId, author: { id, name, profile_image } }], messageCount, uptoMessageId }`.
- `GET /api/conversations/:id/messages?around=<messageId>&limit=40` for jumps to messages that aren't loaded.
- `POST /api/conversations/:id/read` (from 0.4) for "Mark all as read".
- No new socket events. If messages arrive while the sheet is open, the footer shows "+5 new since".

**Server steps**

1. Read the user's `last_read_message_id`, load the messages after it (up to 600; above that, summarise blocks of 300 into 6 lines each, then summarise those lines, which keep their message ids).
2. Format one line per message: `[4816] Leo (Sat 10:42): Booked the villa! 3 nights, all paid`. Photos become `[photo]`, voice notes their transcript (`[voice 0:42] "…"`, from feature 2) or `[voice note 0:42]`, plan cards `[plan: Goa trip, 3 options]`.
3. Ask the model (below), drop any line whose `message_id` wasn't sent, attach the author, save and return.

**Model**

```sql
catchups (conversation_id INT, user_id INT, upto_message_id INT, lines JSONB, message_count INT,
          created_at TIMESTAMPTZ DEFAULT now(), PRIMARY KEY (conversation_id, user_id, upto_message_id))
```

A second tap with no new messages returns the saved row and costs nothing. Rows older than 7 days are deleted.

**Prompt**

```
You write "Catch me up" for Instant, a chat app. {reader} was away and missed the messages
below from the chat "{chat}".
Give at most 3 lines, most important first. Good lines: a decision, a plan with its date or
place, something someone asked {reader} to do or answer, a change to an earlier plan.
Skip greetings, jokes and back-and-forth that went nowhere.
Each line is under 60 characters, in plain words, and names the person when it matters.
Use only facts written in the messages. Never guess a date, time, price or name.
Each line points to the one message that best supports it, by its number in [brackets].
Write in {reader_language}. If nothing important happened, return no lines.
```

```js
const CatchUp = z.object({
  lines: z.array(z.object({
    text: z.string(),
    kind: z.enum(["decision", "date", "place", "stay", "travel", "money", "ask", "info"]),
    message_id: z.number().int(),
  })).max(3),
});
// { "lines": [
//   { "text": "Trip is on: Goa, 14–16 March", "kind": "date", "message_id": 4809 },
//   { "text": "Leo booked the villa", "kind": "stay", "message_id": 4816 },
//   { "text": "Sofía needs a lift from the airport", "kind": "travel", "message_id": 4820 } ] }
```

**Libraries:** `@anthropic-ai/sdk`, `zod`, framer-motion and lucide-react (already in the client).

**Cost and privacy:** 300 messages are about 6,000 input tokens: roughly 3 cents a tap on `claude-opus-5-5` at low effort, and well under a tenth of a cent on `claude-haiku-5-5`. Only the reader's unread messages from that one chat are sent, only when they tap. Nothing is posted to the chat, and only the reader sees the result.

### Edge cases

- The linked message was deleted: the chip turns into "Message deleted" and is disabled.
- The reader had read half the thread: start from `last_read_message_id`, not from the first unread in the list.
- Only photos and voice notes: lines like "Maya shared 6 beach photos" are fine (`info`).
- Messages in several languages: lines are written in the reader's language.
- Every returned line has a bad id: show the "Nothing big" state rather than broken links.
- Double tap while loading: the button is disabled until the request ends.
- Reduced motion: no folding; the sheet fades in.

### Done when

- [ ] The button shows at 20+ unread and is hidden below that.
- [ ] Three lines appear with the right icons; each chip jumps to the right message, even one that wasn't loaded, and lights it up.
- [ ] A second tap with no new messages is instant and makes no AI call (check `ai_usage`).
- [ ] Loading, nothing-important, error and limit states all render.
- [ ] Lines never contain a fact that isn't in the messages (check 10 real chats by hand).
- [ ] Works in a one-to-one chat and in a group; light and dark themes; reduced motion.

---

## 2. Clean voice notes

**What the user gets:** long voice notes arrive shorter and clearer, with long pauses cut and background noise removed, and a one-line summary on top; the original is one tap away.

Scene: `VoiceNotes.tsx`.

### The UI

**Components**

- `VoiceMessage.jsx` (extend the existing one):
  - A summary row on top, shown only when there is a summary: `IconTile` (32 px, `Sparkles`) and the summary (`text-[14px] font-bold leading-snug`), with a divider under it (`border-b border-border/60`, or `border-primary-foreground/15` on my own ink bubble).
  - The existing avatar with the mic badge, play button and waveform.
  - A bottom row: length, time, ticks, a `Clean` pill (`success` tone, `Check` icon, `text-[11px]`) and an "Original" text button (`text-[12px] font-semibold text-muted-foreground hover:underline`) that switches the source.
- `CleaningSweep`: a 3 px `bg-brand` line with `shadow-brand` that sweeps across the waveform while cleaning.
- Waveform marks with wavesurfer's Regions plugin (`wavesurfer.js/dist/plugins/regions.esm.js`): cut pauses in `bg-warn-soft` with a dashed `border-warn`, noise moments in `bg-destructive-soft`, as in the scene.
- `CleanVoiceNotesPrompt`: a small sheet shown the first time someone sends a note over 8 seconds: "Clean up your voice notes? Long pauses and background noise are removed, and a one-line summary is added. The audio is sent to our speech service." with "Turn on" and "Not now". The same switch lives on the Profile page.

**States**

- Sending: the existing spinner.
- Cleaning (both sides): the sweep runs and "Cleaning…" shows in `text-muted-foreground`; the original can already be played.
- Clean: the reveal below, then the clean file plays by default.
- Skipped (under 8 seconds, or music with no speech): looks exactly like today.
- Failed: the sender sees "Couldn't clean · Retry" in small muted text; the receiver just sees a normal note. Cleaning never blocks playback.

**Motion**

- The sweep is a `motion.div` moving left to right over 2 s on repeat.
- The reveal, in the scene's order: the pause regions fade in, then shrink to nothing (`scaleX: 0`, 0.5 s) as the clean waveform loads; the noise marks fade; the length counts down (for example 2:14 to 1:31) with `animate()` in `text-brand`; the `Clean` pill pops in with `POP`.
- The summary row grows open (`height: 0 → "auto"`, `GLIDE`, 0.35 s), like the scene's `Grow`, then the text types itself in (about 20 ms a letter, capped at 0.8 s).

### How it works

**Flow**

1. A free first step in the browser: in `CaptureAudio.jsx`, ask for `getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })` instead of `{ audio: true }`.
2. Upload as today through `/api/messages/add-audio-message`. If the sender has cleaning on and the note is 8 seconds or longer, the controller saves `meta.clean = { status: "pending" }` and queues `cleanVoiceNote(messageId)`.
3. The job:
   - downloads the original from Cloudinary;
   - transcribes it with word timestamps (Deepgram, language detection on);
   - finds the pauses: gaps between words longer than 700 ms are cut down to 250 ms, and silence at the start and end is trimmed to 150 ms;
   - runs ffmpeg once: `highpass=f=80,afftdn=nf=-25`, then the cuts with `aselect='not(between(t,1.20,2.95)+between(t,5.10,6.30))',asetpts=N/SR/TB`, then `loudnorm=I=-16:TP=-1.5:LRA=11`, out as 64 kbps mono mp3;
   - uploads the result to Cloudinary (`instant-chat/audio-clean`) with the existing `uploadFromBuffer`;
   - writes the summary (skipped under 15 seconds);
   - saves `transcript` and `meta.clean = { status: "done", url, originalUrl, beforeMs, afterMs, cuts: [[1.20, 2.95], …] }` plus `meta.summary`, and emits `message-updated`.
4. The client's `PATCH_MESSAGE` merges the patch, and `VoiceMessage` plays the reveal.

**Why these choices**

- Cut on word gaps, not with ffmpeg's `silenceremove`: a plain silence threshold also eats quiet words and the breath before a sentence. Word timestamps say exactly where speech is, and keeping 250 ms of air sounds natural, not chopped.
- Server noise removal on top of the browser's: browser `noiseSuppression` is mild and differs by device. `afftdn` handles steady noise (fans, traffic); `arnndn` with an RNNoise model is the stronger option if tests show it is needed.
- No speed-up and no "um" removal in this version: both sound edited and can cut mid-word.

**API and events**

- `POST /api/messages/:id/clean` (retry, sender only), `PATCH /api/me { cleanVoiceNotes }`.
- `message-updated` from 0.5.

**Model:** `users.clean_voice_notes BOOLEAN DEFAULT false`; `messages.transcript`; `messages.meta.clean` and `meta.summary`.

**Prompt**

```
You write the one-line summary shown on top of a voice note in Instant.
Say what the note tells the listener, in under 70 characters.
Keep facts exactly as said: times, places, amounts, names.
No "In this voice note" or "The speaker says". Write it like a chat message.
Use the speaker's language.
```

```js
const Summary = z.object({ summary: z.string(), language: z.string() });
// { "summary": "Villa's booked. We leave Friday, 6 AM.", "language": "en" }
```

**Libraries:** `ffmpeg-static` (an ffmpeg binary in `node_modules`, run with `child_process.spawn`), `@deepgram/sdk`, `p-queue`, and the Regions plugin that ships with wavesurfer.js 7.

**Cost and privacy:** speech-to-text is roughly half a cent per audio minute, and the summary under a cent on `claude-opus-5-5` at low effort, so about 1 to 1.5 cents per minute of voice note. Cloudinary stores two files per cleaned note. Audio goes to the speech service and the transcript to Claude only when the sender has turned cleaning on; use the speech service's settings that don't keep or train on audio. The transcript is deleted with the message, and the original is always kept and playable.

### Edge cases

- Music or no speech (fewer than 0.5 words a second): no cuts, status `skipped`.
- Very quiet speech: only gaps between recognised words are cut, never inside a word, and no kept piece is shorter than 300 ms.
- Notes over 10 minutes: not cleaned in this version.
- The receiver is already playing the original when cleaning finishes: don't switch mid-play; show "Clean version ready".
- The sender deletes the note during cleaning: the job checks the row still exists before uploading.
- The server restarts mid-job: re-queued on start-up; after two failures, `failed`.
- Notes sent before this feature have no `meta` and render as today.

### Done when

- [ ] A 2-minute note with long pauses and a fan in the background comes back clearly shorter and quieter in the background, with no cut words (check 10 real notes).
- [ ] The summary is one line, under 70 characters, with the facts said in the note.
- [ ] "Original" plays the untouched file.
- [ ] The cleaning, reveal, skipped and failed states all render, for sender and receiver.
- [ ] Cleaning off means no audio leaves the server (check `ai_usage`).
- [ ] Plays in Chrome, Firefox and Safari.

---

## 3. Live translation

**What the user gets:** you write in your language and your friend reads it in theirs, with "See original" one tap away; on calls, the other person's words appear as captions in your language.

Scene: `Translate.tsx` (the two phones, then the call with captions).

### The UI

**Messages**

- A language picker (the Radix `components/ui/select.jsx`) in onboarding step 1 and on the Profile page, defaulting to `navigator.language`.
- `TranslationLabel` under a translated bubble: `flex items-center gap-1 text-[12px] font-bold text-brand` with the `Languages` icon (13 px): "Translated from Spanish · See original". Tapping it shows the original and changes the label to "Original · See translation".
- A "Translate this chat" switch in the chat header's menu, on by default when the members' languages differ.
- States: if the translation isn't ready within 1.5 s, the original shows first and flips when the translation lands; if it fails, the original stays with "Couldn't translate · Retry"; same language means no label.
- Motion: the flip from the scene. `AnimatePresence mode="wait"` keyed on the shown text; exit `rotateX: 90`, enter from `rotateX: -90`, 0.22 s each, `transformPerspective: 600`, origin bottom-left on incoming bubbles. The label fades in 120 ms later.

**Calls**

- `CaptionsButton` in the call controls of `VideoCallModal.jsx` and `VoiceCallModal.jsx` (lucide `Captions` icon, same round button style; `bg-primary text-primary-foreground` when on).
- `LiveCaptionsBadge`, top left: a `light` pill with a pulsing `bg-destructive` dot: "Live captions · ES → EN".
- `CaptionBox`, centred above the controls: `rounded-[26px] bg-black/75 text-white px-8 py-4 text-center max-w-[80%]`. Two lines: the original (`text-base font-semibold text-white/60`) and the translation (`text-2xl font-extrabold tracking-[-0.02em]`). In voice calls it sits under the avatar. Only the last two sentences are kept.
- `CaptionsConsentCard` for the other person: "Maya turned on live captions. Your voice will be turned into text. Allow / No thanks".
- States: off (default), waiting for the other person, starting ("Starting captions…"), live, paused while the speaker is muted, and error ("Captions stopped · Retry").
- Motion: interim text updates with no animation (it changes several times a second). When a sentence is final, the original shrinks and fades (as in the scene, 40 to 22 px, opacity 1 to 0.6) and the translation types in fast (about 25 ms a letter, capped at 0.6 s). The box rises 20 px on its first appearance.

### How it works

**Messages**

- `users.language` (ISO 639-1, like `en` or `es`).
- When a text message is saved, the server collects the other members' languages that differ from the sender's (one in a one-to-one chat, up to a few in a group). It translates with a 1.5 s budget before emitting; if that runs out, it emits the original and sends `message-translated { conversationId, messageId, lang, text, sourceLang }` to the user room when ready.
- `msg-receive` carries `translations: { es: "…" }`, and the bubble shows the reader's language.
- Older messages: the messages endpoint left-joins the reader's translation; missing ones on the loaded page are translated in one batched call (up to 20 messages, answers keyed by id).
- Skipped: emoji-only messages, links only, two characters or fewer, and anything the model marks as already in the target language.
- The previous 3 messages go along as context, so short replies like "same!!" or "on it" translate correctly.

```sql
users + language TEXT DEFAULT 'en'
message_translations (message_id INT REFERENCES messages ON DELETE CASCADE, lang TEXT, text TEXT,
                      source_lang TEXT, created_at TIMESTAMPTZ DEFAULT now(), PRIMARY KEY (message_id, lang))
```

**Prompt (messages)**

```
Translate one message from a casual chat between friends into {target_name}.
Keep the tone, slang, emojis, names, @mentions, links and numbers.
Don't add, explain or soften anything.
The earlier messages are only context; translate only the last one.
If the last message is already in {target_name}, return it unchanged and set same_language to true.
```

```js
const Translation = z.object({ source_lang: z.string(), text: z.string(), same_language: z.boolean() });
// { "source_lang": "en", "text": "¿Puedes enviar la dirección?", "same_language": false }
```

**Calls**

The audio is peer-to-peer, so the server never hears the call. While captions are on, each browser also sends its own microphone to the server:

- Capture: an `AudioWorklet` turns the local mic into 16 kHz mono 16-bit PCM in 100 ms chunks (the same worklet that Hold-to-talk uses). Plain PCM works with every streaming speech service and avoids Safari's different `MediaRecorder` format.
- Events: `caption-start { callId, lang }`, then binary `caption-audio { callId, seq, pcm }`, then `caption-stop`. The server opens one streaming speech session per speaker (Deepgram live, `encoding=linear16`, `sample_rate=16000`, interim results on, the speaker's language).
- Interim text goes to the other person as `call-caption { callId, from, seq, final: false, text, lang }`. Final sentences are translated with the same prompt (the last two sentences as context) and sent as `call-caption { …, final: true, translated, translatedLang }`.
- Consent: `captions-request { callId }` → `captions-requested` on the other side → `captions-consent { callId, allow }`.
- When the speaker mutes (`track.enabled = false`), the worklet stops sending.
- Each stream has exactly one speaker, so no speaker detection is needed, and these segments feed Call recaps.
- `callId`: the caller makes a UUID and sends it in `call-user`; `accept-call` and `end-call` carry it. Feature 4 stores it.
- Why not the browser's Web Speech API: it works properly only in Chrome and Edge, Chrome sends the audio to Google anyway, and quality varies. It is only good for a quick prototype.
- Targets: interim text within 0.5 s, a translated final sentence within 1.2 s.

**Libraries:** `@deepgram/sdk`, `@anthropic-ai/sdk`, `zod`; the browser's Web Audio API; the existing socket.io and Radix select.

**Cost and privacy**

- Messages: about 0.3 to 0.5 cents per translated message on `claude-opus-5-5` at low effort, about a hundredth of a cent on `claude-haiku-5-5`. Each message is translated once per language and stored.
- Captions: speech-to-text is roughly half a cent per minute per speaker, plus translation of about 10 sentences a minute: about 3 to 5 cents a minute per speaker on Opus, and about a tenth of a cent on Haiku, which also answers faster. Captions are where the model choice changes the bill and the delay the most, so test both models on a few recorded calls and decide with those numbers.
- Message text goes to Claude only in chats where translation is on, and only for messages that need it. Captions take audio off the peer-to-peer path, so both people must allow it, the badge stays on screen the whole time, and no audio is stored. Caption text is kept only if Call recap is on.

### Edge cases

- One message in two languages: translate the whole message into the reader's language.
- Names that are also words ("Rose", "Joy"): the prompt keeps names; context helps.
- The reader changes language: new translations are fetched on demand; old ones stay in the table.
- A group with four languages: up to three translations per message, each made once.
- Wrong language detection: "See original" is always there.
- Captions with a noisy room: only final sentences are translated, so interim junk never reaches the translation line.
- Bad network: interim captions are dropped first; final ones are kept.

### Done when

- [ ] English and Spanish users chat both ways; each sees their own language with "See original".
- [ ] Late translations flip in place without moving the scroll position.
- [ ] Emoji-only and same-language messages make no AI call.
- [ ] Captions on a call show the other person's words in my language, within about a second of the end of each sentence.
- [ ] Captions can't start without the other person's consent, and the badge is visible the whole time.
- [ ] Works in Chrome, Firefox and Safari; light and dark.

---

## 4. Call recaps

**What the user gets:** when a call ends, a recap card lands in the chat with the plan in one line and who does what, with boxes people tick off.

Scene: `Recap.tsx`.

### The UI

**Components**

- `CallLogPill`: calls aren't written to the chat today. After every call a centred pill appears: `bg-muted text-muted-foreground rounded-full px-3.5 py-1.5 text-[13px] font-bold` with a `Video` or `Phone` icon: "Video call · 24 min" (or "Missed video call").
- `RecapToggle` in the call controls: a `Sparkles` button, `bg-brand text-brand-foreground` when on; while on, a "Recap on" `light` pill shows top left.
- `RecapConsentCard` for the others on the call: "Maya wants a recap of this call. What you say will be turned into text for the recap. Allow / No thanks".
- `RecapCard`, a full-width system card in the message list: `rounded-card bg-card shadow-lift-soft p-5 flex flex-col gap-4`.
  - Header: `IconTile` (44 px, `Sparkles`), "Call recap" (`text-lg font-extrabold`), and on the right "24 min · 4 people" (`text-sm font-semibold text-muted-foreground`).
  - The plan: `rounded-[18px] bg-brand-soft px-4 py-3`, a label "THE PLAN" (`text-[11px] font-extrabold tracking-[0.08em] text-brand-deep`) and the plan (`text-[17px] font-extrabold tracking-[-0.02em]`).
  - "WHO DOES WHAT" (`text-[11px] font-extrabold tracking-[0.08em] text-muted-foreground`), then `RecapTaskRow`s: avatar (32 px), task (`text-[15px] font-semibold`), and a 28 px box (`rounded-[10px] border-[2.5px] border-border`). Done: `bg-success border-success` with a white `Check`, and the task in `line-through text-muted-foreground`. A task with no owner shows an "Up for grabs" chip; tapping it takes the task.
  - "Decisions" and "Still open" as collapsed lists (`ChevronDown`).

**States**

- Right after hang-up: the card appears at once with its header and three `.shimmer` rows: "Writing the recap…".
- Ready: the content fills in.
- Nothing agreed: "No firm plan yet" in the plan block, in `text-muted-foreground`, and only the open questions.
- Too short (under about 40 words spoken): only the call pill, with "Too short for a recap".
- Failed: "Couldn't write the recap · Retry" for the people who were on the call.

**Motion**

- On hang-up the call screen folds away, as in the scene: `exit={{ scale: 0.2, opacity: 0 }}` over 0.35 s, easing in.
- The card springs in from `scale: 0.3` with `SHEET`; task rows rise one by one, 60 ms apart.
- Ticking a box: the box fills `bg-success` and the check pops with `TICK` (stiffness 260, damping 11); other people see the same pop when `message-updated` arrives.

### How it works

**Calls get an id and a record**

```sql
calls (id UUID PK, conversation_id INT REFERENCES conversations, kind TEXT, started_by INT,
       started_at TIMESTAMPTZ, connected_at TIMESTAMPTZ, ended_at TIMESTAMPTZ,
       recap BOOLEAN DEFAULT false, recap_status TEXT)
call_participants (call_id UUID REFERENCES calls ON DELETE CASCADE, user_id INT,
                   joined_at TIMESTAMPTZ, left_at TIMESTAMPTZ, recap_consent BOOLEAN,
                   PRIMARY KEY (call_id, user_id))
call_segments (call_id UUID REFERENCES calls ON DELETE CASCADE, user_id INT,
               start_ms INT, end_ms INT, text TEXT, lang TEXT)
```

The `callId` from feature 3 travels in `call-user`, `accept-call` and `end-call`. The server records start, connect and end, and on end saves a `call` message (`meta: { callId, kind, durationSec, missed }`), which is the call pill.

**Flow**

1. Consent: `recap-request { callId }` → `recap-requested` on the others' screens → `recap-consent { callId, allow }`. Recording starts only when everyone allows; then the server emits `recap-state { callId, on: true }` and both screens show the badge. Anyone can turn it off, and `recap-state` off stops it at once.
2. Transcript: the same per-speaker stream as captions (feature 3). If captions are already on, reuse that stream. Final sentences go into `call_segments`.
3. End: on `end-call`, or 30 s after a participant's socket drops, mark the call ended and queue `writeRecap(callId)`. To run it once even if both sides hang up together: `UPDATE calls SET recap_status = 'writing' WHERE id = $1 AND recap_status = 'pending' RETURNING id`.
4. The job formats the transcript (`[03:12] Maya: I can drive, I'll pick everyone up at six`), asks the model, sets any `owner_id` that isn't a participant to `null`, saves a `recap` message (`meta: { callId, plan, tasks: [{ id, ownerId, text, done }], decisions, openQuestions, minutes, people }`), emits it to the room, and deletes the call's `call_segments`.
5. Ticking: `PATCH /api/messages/:id/recap-tasks/:taskId { done }` updates the task inside `meta` (with `jsonb_set`, in a transaction) and emits `message-updated`. Anyone who was on the call can tick.

Calls over an hour are summarised in 20-minute blocks first, then merged.

**Prompt**

```
You write the recap of a call in Instant. It is posted to the chat when the call ends.
People on the call (id: name): {7: Maya, 9: Leo, 12: Sofía, 15: Arjun}.
From the transcript, find:
- plan: one sentence with what was agreed, with the day, time and place if they were said.
  null if nothing was agreed.
- tasks: things someone agreed to do. owner_id is the person who agreed, from the list above,
  or null if nobody took it. Each task is under 50 characters and starts with a verb.
- decisions: other things that were settled (at most 4).
- open_questions: things left unanswered (at most 3).
Use only what was said. A suggestion nobody agreed to is not a task.
Write in {chat_language}.
```

```js
const Recap = z.object({
  plan: z.string().nullable(),
  tasks: z.array(z.object({ owner_id: z.number().int().nullable(), text: z.string() })).max(8),
  decisions: z.array(z.string()).max(4),
  open_questions: z.array(z.string()).max(3),
});
// { "plan": "Leave Friday, 6 AM, from Maya's",
//   "tasks": [ { "owner_id": 7, "text": "Drives the car" },
//              { "owner_id": 15, "text": "Picks up Sofía at the airport" },
//              { "owner_id": 9, "text": "Brings the speaker" },
//              { "owner_id": 12, "text": "Brings snacks" } ],
//   "decisions": [], "open_questions": [] }
```

**Libraries:** the same as captions, plus `p-queue`.

**Cost and privacy:** this is the most expensive feature. Speech-to-text is roughly half a cent per minute per speaker, so a 24-minute call between two people is about 25 cents (nothing extra if captions were already on), and the recap itself is about 3 to 5 cents on `claude-opus-5-5`. It is also the most sensitive, so: everyone on the call must allow it; the badge stays visible; it stops the moment anyone turns it off; no audio is stored; `call_segments` are deleted once the recap is written; and only the chat's members see the recap.

### Edge cases

- Someone says no: no recap, and the asker sees "Leo declined the recap".
- Someone is muted for a while: that time has no transcript, which is fine.
- The call drops instead of ending: the recap is written 30 s later from what was captured.
- Nothing decided: plan is `null`, and the card shows "No firm plan yet".
- "Someone should bring snacks": owner `null`, shown as "Up for grabs".
- People speak over each other: separate streams per speaker, so both are captured.
- Chat members with different languages: the recap is written in the chat's main language, and feature 3 translates it on read (keyed by message id and language).
- Group calls need groundwork 0.2 and a mesh of up to four people, or an SFU beyond that.

### Done when

- [ ] Every call leaves a call pill in the chat, including missed calls.
- [ ] With everyone's consent, hanging up shows the shimmer card at once and the recap within about 10 seconds.
- [ ] The plan and tasks match what was said on 5 real test calls, and no task appears that nobody agreed to.
- [ ] Ticking a box updates live for everyone in the chat.
- [ ] Without consent, no audio leaves either browser (check the network tab).
- [ ] `call_segments` are empty after the recap is written.

---

## 5. Plan cards

**What the user gets:** a long "where and when?" thread becomes one card with the real options; everyone taps to vote, and the winner lights up.

Scene: `Plans.tsx`.

### The UI

**Components**

- `MakePlanChip`: a `soft` pill above the composer, "Turn this into a plan?", shown when the thread looks like planning (heuristic below). The paperclip button in `MessageBar.jsx`, which does nothing today, becomes a small menu with "Photo" and "Plan" (`MapPin` icon).
- `PlanDraftSheet`: the AI's draft, editable before anything is posted: title, question, options (rename, remove with `X`, "Add option"), "Based on 52 messages" with a "Show messages" link that lights up the source messages, and a "Post plan" button (`variant="default"`).
- `PlanCard`, posted as a `plan` message: `rounded-card bg-card shadow-lift-soft p-5 flex flex-col gap-3 w-full max-w-[440px]`.
  - Header: `IconTile` (`MapPin` for places, `CalendarDays` for dates, `ListChecks` otherwise), the title (`text-xl font-extrabold tracking-[-0.035em]`) and "Plan · Weekend Crew · pick a weekend" (`text-[13px] font-semibold text-muted-foreground`).
  - `PlanOption` rows: `relative h-14 rounded-[16px] border-2 border-border overflow-hidden`. A fill bar behind (`bg-brand/15` for the leader, `bg-muted` for the rest) whose width is votes ÷ members; a 22 px radio (filled `bg-brand` with a white check when it's my vote or the winner); the label (`text-[15px] font-bold flex-1`); the voters' avatars (26 px, overlapping by 8 px, `ring-2 ring-card`); and the count (`tabular-nums font-extrabold`, `text-brand` for the leader).
  - Footer: "4 of 6 voted" in muted text; the creator sees "Close vote" (`variant="ghost"`). When closed: a `success` pill, "5 of 6 going · 14–16 March".

**States**

- Suggestion: the chip shows at most once per thread.
- Drafting: the sheet opens with shimmer rows and "Reading 52 messages…".
- No options found: the draft opens empty with "Couldn't find clear options. Add them here."
- Voting, closed, and a tie ("Tie. Maya picks.", where the creator taps an option to settle it).
- Vote failed: the optimistic vote rolls back with a toast.

**Motion**

- Drafting: the last messages on screen shrink and fade towards the composer (`scale` to 0.2, `opacity` 0, 10 ms apart), the scene's "pull into one card", while the sheet rises.
- Posting: the card springs in from `scale: 0.2` (stiffness 170, damping 13) with a soft white bloom (a `bg-card` radial overlay fading out over 0.4 s).
- Voting is optimistic. My avatar moves into the chosen row with a shared `layoutId={"voter-" + planId + "-" + userId}`, so changing my vote glides it from one row to the other. Bars animate their width on a spring (stiffness 200, damping 26), and counts cross-fade.
- Winner: the row's border turns `border-brand`, its radio fills and the check pops, and the green pill springs in (stiffness 200, damping 12).

### How it works

**API**

- `POST /api/conversations/:id/plans/draft { fromMessageId?, toMessageId? }`: the last 80 messages by default (or since the last plan). Returns the draft; nothing is saved.
- `POST /api/conversations/:id/plans { title, question, kind, options: [{ label, detail }], sourceMessageIds }`: saves the plan and its options, posts a `plan` message (`meta: { planId }`) and emits it.
- `PUT /api/plans/:id/vote { optionId }`, `DELETE /api/plans/:id/vote`, `POST /api/plans/:id/close` (creator; any member if the creator has left).
- Plan state comes with the messages when a chat loads (a join), so cards render without extra calls.

**Socket:** after every vote or close the server sends `plan-updated { planId, options: [{ id, votes, voterIds }], status, winnerOptionId }` to the room. The client always takes the server's counts over its own guess.

**Model**

```sql
plans (id SERIAL PK, conversation_id INT REFERENCES conversations, message_id INT REFERENCES messages,
       created_by INT, title TEXT, question TEXT, kind TEXT, status TEXT DEFAULT 'open',
       winner_option_id INT, created_at TIMESTAMPTZ DEFAULT now(), closed_at TIMESTAMPTZ)
plan_options (id SERIAL PK, plan_id INT REFERENCES plans ON DELETE CASCADE, label TEXT,
              detail TEXT, position INT)
plan_votes (plan_id INT REFERENCES plans ON DELETE CASCADE, user_id INT, option_id INT
            REFERENCES plan_options ON DELETE CASCADE, voted_at TIMESTAMPTZ DEFAULT now(),
            PRIMARY KEY (plan_id, user_id))
```

One vote per person (the primary key; voting again is an upsert). The vote closes by itself when every member has voted and there is no tie.

**Suggestion heuristic (free, no AI):** in the last 30 minutes, 15 or more messages from 3 or more people that mention days, dates, months or places, or ask questions. The AI runs only when someone taps.

**Prompt**

```
These messages are from a group chat trying to decide something.
Find the one question they are trying to answer, and the real options people suggested (2 to 5).
Merge the same option said in different ways ("14th?" and "14–16 works").
Leave out options that were ruled out and that nobody defended.
title: 2 to 4 words. question: under 60 characters.
Each option label is short enough to tap (under 30 characters) and keeps dates and names exactly as written.
For each option, list the [ids] of the messages that suggested or backed it.
Use only what is in the messages. If there is no real choice to make, return no options.
```

```js
const PlanDraft = z.object({
  title: z.string(),
  question: z.string(),
  kind: z.enum(["date", "place", "choice"]),
  options: z.array(z.object({
    label: z.string(),
    detail: z.string().nullable(),
    source_message_ids: z.array(z.number().int()),
  })).max(5),
});
// { "title": "Goa trip", "question": "Which weekend?", "kind": "date",
//   "options": [ { "label": "Fri 14 – Sun 16 March", "detail": null, "source_message_ids": [5101, 5108] },
//                { "label": "Fri 21 – Sun 23 March", "detail": null, "source_message_ids": [5112] },
//                { "label": "Fri 4 – Sun 6 April", "detail": null, "source_message_ids": [5120] } ] }
```

**Libraries:** nothing new; framer-motion's `layoutId` and spring animations do the work.

**Cost and privacy:** one AI call per draft (about 80 messages, around 2,000 tokens): 1 to 2 cents on `claude-opus-5-5`. Votes cost nothing. Only the selected messages are sent, only when someone taps, and nothing is posted until the creator has checked the draft.

### Edge cases

- One-to-one chat: works with two voters.
- Someone joins after the plan is posted: they can vote, and "of N" updates.
- Someone leaves: their vote is removed from the counts.
- Two votes at the same moment: the primary key and upsert keep it right; `plan-updated` settles every screen.
- Voting on a closed plan: `409`, and the rows are disabled.
- An edited draft has two options with the same label: merged when saving.
- Translation is on: option labels are translated with feature 3's table, but votes point at option ids, so they still count together.

### Done when

- [ ] A real 50-message planning thread becomes a draft with the right 2 to 5 options and correct source links.
- [ ] The creator can edit the draft before posting.
- [ ] Votes update live for everyone; changing a vote glides the avatar to the new row.
- [ ] Auto-close, manual close and the tie flow all work, and the winner pill shows.
- [ ] Works in a one-to-one chat and in a group; light and dark; reduced motion.

---

## 6. Hold-to-talk

**What the user gets:** press and hold to talk; everyone in the chat who is online hears you live, like a walkie-talkie, and everyone else gets it as a voice note.

Scene: `Talk.tsx`.

### The UI

**Components**

- `TalkButton`: the composer's existing mic button. A tap still opens the voice-note recorder as today; a press held for 250 ms or more starts Talk.
- `TalkPanel`, over the chat area while talking or listening: `absolute inset-0 canvas flex flex-col items-center justify-center`.
  - An "Instant Talk" `ink` pill with lucide's `Radio` icon at the top.
  - A 160 px round button in the centre: `bg-primary text-primary-foreground shadow-ink` at rest, `bg-brand shadow-brand` while held, with a 64 px `Mic`.
  - The label under it: `text-2xl font-extrabold tracking-[-0.03em]`, "Hold to talk", then "Talking to Weekend Crew · 0:03" (`text-brand`), then "Heard live by 3 friends".
  - `MemberTile`s around the button (in a row on phones): `w-[120px] rounded-[22px] bg-card shadow-lift-soft py-3 flex flex-col items-center gap-2` with an avatar (56 px), the name and 7 level bars.
- `TalkIncoming`: when someone else talks, their tile is lit, the button is disabled, and the label reads "Leo is talking…".

**States**

- Idle, holding, and someone else talking.
- Nobody online: "Nobody's online right now. It'll be sent as a voice note." (still allowed).
- Microphone blocked: an alert, "Allow the microphone in your browser settings".
- Sound blocked on a listener (the browser's autoplay rule): a banner, "Tap to hear Leo live", which resumes the audio.
- Released: "Heard live by 3 friends" for 2 seconds, then the panel closes.
- Cut off by the network: "Talk cut off. Sent what we had as a voice note."

**Motion**

- Press: `whileTap` scale 0.92, settling at 0.96 while held. The colour goes from ink to brand in 0.15 s, the mic icon breathes (scale 1 to 1.06, every 0.4 s), and a pulsing ring grows between 14 and 22 px of brand at 18%.
- Ripples: while held, a new ring (`border-brand/45`) starts every 0.5 s and grows from scale 1 to 6 while fading out over 2 s, with at most 6 at once.
- Tiles light up (a 4 px brand ring, and their bars come alive) when that friend's `talk-heard` arrives. Real network delay staggers them, so the light spreads outwards like in the scene.
- The bars follow real audio levels: the talker's mic level from an `AnalyserNode`, and on each listener their own playback level. Never random.
- `navigator.vibrate?.(10)` on start and stop, for Android.

### How it works

**Why not WebRTC:** a peer connection takes 1 to 2 seconds to set up, and you need one per listener. That kills the "press and talk now" feeling. Talk is one-way and short, so small audio packets over the existing Socket.IO connection start in about 200 ms. For large groups, an SFU later.

**Flow**

1. Floor: one talker per chat. The server keeps `talkFloor`, a `Map` from conversation id to `{ userId, since }`. `talk-start { conversationId }` answers through its acknowledgement with `{ ok: true }` or `{ ok: false, holder }`, and on success the room gets `talk-started { conversationId, from }`.
2. Sending: `getUserMedia` (echo cancellation and noise suppression on), then an `AudioWorklet` that turns the mic into 16 kHz mono 16-bit PCM. The client sends `talk-chunk { conversationId, seq, pcm }` every 100 ms (about 3.2 KB each; Socket.IO sends `ArrayBuffer`s as binary).
3. Relay: the server checks the sender holds the floor and relays to the room with Socket.IO's `volatile` flag, so late packets are dropped instead of queued. Old audio is worse than a gap.
4. Playing: each listener has one `AudioContext`, turns the PCM into float samples, and schedules each chunk at `max(ctx.currentTime + 0.12, nextStart)`, a 120 ms buffer against jitter. When playback starts, it sends `talk-heard { conversationId, from }`, which the server passes to the talker's user room.
5. Saving: at the same time, `MediaRecorder` records the same stream. On release the client sends `talk-end`, and the recording uploads through the existing `/api/messages/add-audio-message` with `meta.source = "talk"` and `meta.heardBy`. Offline members get a normal voice note, which feature 2 can clean and summarise; listeners who heard it live see it as played.
6. Limits: 60 seconds per hold (with a 5-second countdown, then auto-release). The server frees the floor on disconnect or after 2 seconds without chunks.

**Events:** `talk-start` (with acknowledgement), `talk-started`, `talk-chunk` (binary, volatile), `talk-heard`, `talk-end`, `talk-stopped { conversationId, from, reason }`.

**Model:** nothing new; `meta.source` and `meta.heardBy` on the saved voice note.

**Libraries:** none new. `AudioWorklet` and the Web Audio API are built into Chrome, Firefox and Safari (14.1 and later). The PCM worklet is shared with feature 3's captions.

**Cost and privacy:** no AI. Bandwidth is about 32 KB/s per listener through the server, so 10 seconds to 5 people is about 1.6 MB, which is fine for small groups; later, encoding Opus with WebCodecs' `AudioEncoder` where supported cuts that about tenfold. Live audio passes through the server but isn't stored; the saved voice note is stored like any other. Only members of the chat are in its room (groundwork 0.3).

### Edge cases

- Two people press at once: the first acknowledgement wins, and the second sees "Leo is talking".
- The talker's network drops: the floor is freed after 2 seconds, listeners stop after 1 second of silence, and the recording uploads when the connection returns (it is lost if the tab closes).
- A listener is on a call: don't play it live; they get the voice note.
- Mobile: use pointer events with `setPointerCapture`, block the long-press menu (`onContextMenu` → `preventDefault`), and add `select-none` and `touch-action: none`, so holding doesn't select text or scroll.
- A press shorter than 250 ms counts as a tap and opens the recorder.
- The talker switches chats while holding: Talk keeps going to the first chat, with a small bar showing it.
- Safari on iOS needs a user gesture to start the mic and audio; the press itself is that gesture, and listeners get the "Tap to hear" banner.

### Done when

- [ ] Holding the mic for 250 ms starts Talk; a tap still opens the recorder.
- [ ] A listener on another device hears the talker in under half a second, with no build-up of delay over a 60-second talk.
- [ ] Only one person can talk per chat at a time.
- [ ] Each listener's tile lights up when their audio starts, and the talker sees "Heard live by N".
- [ ] Offline members get a normal voice note.
- [ ] Works on Chrome for Android and Safari on iOS, including the autoplay banner.

---

## Suggested build order

1. **Groundwork**, in this order: migrations, socket auth and rooms (and moving emits to the server), conversations and groups, per-member read state, `meta` and `PATCH_MESSAGE`, the AI module with usage logging, jobs, then the shared UI pieces. Everything below depends on it.
2. **Live translation for messages.** The smallest AI feature; it proves the AI module, the 1.5-second "send now, patch later" flow and the translations cache.
3. **Catch me up.** Text only, and it needs the read state from the groundwork.
4. **Clean voice notes.** Adds speech-to-text, ffmpeg and the job queue. Its transcripts then make Catch me up better.
5. **Plan cards.** A new message type with live votes and no audio, a good break from the audio work.
6. **Hold-to-talk.** Builds the PCM worklet and audio over sockets, and saves through the voice-note path.
7. **Live captions on calls.** Reuses the worklet, adds call ids and per-speaker streaming.
8. **Call recaps.** Reuses the caption stream and the card patterns. It is the most expensive and the most sensitive feature, so it goes last, once consent and limits are proven.

Each step ships on its own, behind its flag in `server/src/config/features.js`.
