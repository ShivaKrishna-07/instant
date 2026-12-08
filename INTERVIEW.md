# Instant: interview questions and answers

Answers about Instant, the chat app in this repo, in my own words. Every answer points at the real files, libraries and events, so I can open the code and show it.

## Quick facts

- **Client** (`client/`): Next.js 16 (App Router), React 19, Tailwind CSS v4, framer-motion 12, socket.io-client 4, axios, NextAuth 4 (Google), wavesurfer.js 7, emoji-picker-react, Radix (dialog, select, toast), lucide-react.
- **Server** (`server/`): Node, Express 5, Socket.IO 4, `pg` (node-postgres), multer (memory storage), Cloudinary SDK with streamifier.
- **Database**: PostgreSQL with two tables, `users` and `messages`.
- **REST routes**: `POST /api/auth/check-user`, `POST /api/auth/onboard-user`, `GET /api/auth/get-user`, `GET /api/auth/get-contacts`, `POST /api/auth/logout`, `POST /api/messages/add-message`, `POST /api/messages/add-image-message`, `POST /api/messages/add-audio-message`, `GET /api/messages/get-messages/:from/:to`, `GET /api/conversations`.
- **Socket events**: `add-user`, `user-online`, `user-offline`, `is-online` (with an acknowledgement), `send-msg` → `msg-receive`, and for calls `call-user` → `incoming-call`, `accept-call` → `call-accepted`, `reject-call` → `call-rejected`, `ice-candidate` → `ice-candidate`, `end-call` → `call-ended`.

---

## The pitch

### 1. Give me the 30-second pitch.

Instant is a real-time chat app I built end to end. You sign in with Google, set up a profile, and chat one to one with text, photos and voice notes, with ticks for sent, delivered and read. You can also make voice and video calls that go straight between the two browsers over WebRTC; my server only passes the setup messages. The front end is Next.js 16 and React 19, the back end is Express 5 with Socket.IO and PostgreSQL, and photos and audio live on Cloudinary.

### 2. Now give me the 2-minute version.

You sign in with Google through NextAuth. A new user goes through a two-step onboarding: a display name (at least three characters) and an about line, then a profile picture from a cartoon avatar library or the camera (the server uploads camera photos to Cloudinary; library avatars are stored as their path). The main screen is a chat list with the last message, the time, ticks and an unread badge, next to the open chat. In a chat, the header shows live online or offline status, and you can search the conversation with highlighted matches.

A text message is saved through REST and then pushed to the other person through Socket.IO, and the ticks show `sent`, `delivered` or `read`. Photos and voice notes are uploaded with multer and stored on Cloudinary; voice notes are recorded in the browser with pause, resume and a preview, and play on a waveform. Calls use WebRTC: the browsers swap an offer, an answer and ICE candidates through my socket server, find a path with Google's STUN server, and then send audio and video directly to each other.

It has a light and a dark theme from one set of design tokens, and framer-motion animations that I kept short so the app still feels fast. The next step is a set of features in `FEATURES-TO-BUILD.md`: catch-up summaries, cleaned voice notes, translation, call recaps, plan cards and hold-to-talk.

---

## Architecture and data flow

### 3. Walk me through the architecture.

There are two apps in one repo: `client/` (Next.js) and `server/` (Express plus Socket.IO). The client runs on Vercel. The server is a long-running Node process, because it has to hold WebSocket connections open. Anything that must be saved goes over REST under `/api`; anything that must arrive right now (a new message, presence, call setup) goes over Socket.IO. PostgreSQL stores users and messages, and Cloudinary stores the photo and audio files; the message row only keeps the file's URL. During a call, the audio and video never touch my server.

### 4. What happens, step by step, when I send a text message?

`MessageBar.jsx` calls `POST /api/messages/add-message` with the text, `from` and `to`. In `MessageController.js`, `addMessage` checks `onlineUsers.has(to)` and inserts the row as `delivered` if the receiver is online, otherwise `sent`. The client gets the saved row back, dispatches `ADD_MESSAGE` so my own bubble appears with its ticks, and emits `send-msg` with that row. The server finds the receiver's socket id in `onlineUsers` and emits `msg-receive` to it. On the other side, the listener in `Main.jsx` dispatches `ADD_MESSAGE` and the bubble animates in.

**Follow-up: why does the client emit `send-msg`, and not the server after saving?** It started that way because the controller didn't have the socket. Having the server emit right after the insert would be better: one fewer hop, and the server, not the client, decides who sent what. It is on my list together with socket authentication.

### 5. Why save over REST and then notify over the socket, instead of doing everything over the socket?

REST gives me a clear request and response with status codes, and my auth middleware already protects it. File uploads are much easier as multipart requests with multer than as socket messages. The response also returns the real database row (id, `created_at`, status), so the UI shows real data. The socket is only a doorbell. If the doorbell fails, nothing is lost, because the message is already in the database and shows up the next time the chat loads.

### 6. How is the code organised?

On the client, `src/app` holds the pages: `page.js` renders `Main`, plus `login`, `onboarding`, `profile` and the NextAuth route at `api/auth/[...nextauth]/route.js`. Components are grouped by area in `src/components`: `Chat/`, `Chatlist/`, `Call/`, `common/` and the small UI kit in `ui/` (button, input, dialog, select, toast, loader). Global state lives in `src/context`, and the axios client in `src/utils/api.js`. On the server, `src/index.js` sets up Express and Socket.IO, `routes/` map URLs to `controllers/`, and all SQL lives in one file, `db/helpers.js`, so I can see every query in one place.

### 7. How does state work on the client? Why not Redux?

One React Context with `useReducer`: `StateContext.jsx` provides it, `StateReducers.js` holds the reducer, and `constants.js` lists the action names (`reducerCases`). It holds the user, the open chat, the messages, the socket, the search state and the call state (`outgoingCall`, `incomingCall`). The app has one main screen, so a context and a reducer give me Redux-style predictable updates without another library. The socket is stored as a ref object, so its identity never changes and effects don't re-run. The cost is that every consumer re-renders on any change; if the app grows I'd split it into separate contexts for chat and calls, or move to Zustand with selectors.

---

## Real-time messaging

### 8. How does the server know which socket belongs to which user?

`server/src/index.js` keeps `global.onlineUsers`, a `Map` from user id to socket id. When the client connects, it emits `add-user` with its id, and every relay (`send-msg`, the call events) looks up `onlineUsers.get(to)` and sends with `socket.to(socketId).emit(...)`. On `disconnect`, the server finds the entry with that socket id, deletes it and emits `user-offline`. The limits: one socket per user (a second tab replaces the first), the map lives in memory on one server, and the user id is whatever the client says.

**Follow-up: how would you fix that?** Authenticate the socket in `io.use`, then `socket.join("user:" + id)` and send with `io.to("user:" + id)`. Rooms handle many tabs for free, and with the Redis adapter they work across several servers.

### 9. How do the read ticks work?

Each message has a `message_status`. It is saved as `delivered` if the receiver is in `onlineUsers` at that moment, or `sent` if not. When the receiver opens the chat, `getMessages` marks every message where they are the receiver and the status isn't `read` as `read`. `MessageStatus.jsx` draws one tick for `sent`, two grey ticks for `delivered`, two blue ticks (`text-tick`, `#34b7f1`) for `read`, plus a spinner for `sending` and an alert icon for `failed`. The chat list shows the same ticks when the last message is mine.

**Follow-up: does the sender see the blue ticks turn on live?** Not yet. The status changes in the database, but no socket event tells the sender, so they see blue ticks the next time they open the chat. A message saved as `sent` also stays `sent` when the receiver comes online later. The fix is a `messages-read` event emitted from `getMessages` to the sender, and marking pending messages as `delivered` on `add-user`, with a reducer case that updates the statuses in place.

### 10. How does online and offline status work?

When a user registers with `add-user`, the server emits `user-online` with their id to everyone; on disconnect it emits `user-offline`. When I open a chat, `ChatHeader.jsx` asks `socket.emit("is-online", id, callback)`, a Socket.IO acknowledgement, so I get the current state at once instead of waiting for the next event. Then it listens for `user-online` and `user-offline` for that one id, and removes those listeners when I switch chats. Broadcasting to everyone is fine for a small app, but at scale I'd send presence only to the user's contacts, and add "last seen".

### 11. What happens if the receiver is offline?

The message is saved as `sent`, and the `send-msg` relay finds no socket, so it does nothing. When the receiver logs in, `GET /api/conversations` puts the chat at the top with an unread count, and opening it loads the message from the database and marks it read. There are no push notifications yet; that would need Web Push with a service worker.

### 12. What happens when the connection drops?

socket.io-client reconnects by itself. Each reconnect gets a new socket id, so `Main.jsx` emits `add-user` inside the `connect` handler, which runs again on every reconnect and registers the new id. Saving still goes over REST, so a message sent during a short drop is still saved. If the POST itself fails, the text stays in the input box, because `setMessage("")` only runs after a successful save, so the user can press send again. What's missing is filling the gap on reconnect: fetching messages newer than the last one I have, since `msg-receive` events sent while I was offline are lost.

### 13. How does search inside a chat work?

It runs on the client over the loaded messages. The search icon or Ctrl/Cmd+Shift+F opens a floating bar in `ChatHeader.jsx`; the query goes into the context. `ChatContainer.jsx` collects the indexes of text messages that contain the query, and the up and down buttons (or Enter) move through them with wrap-around, calling `scrollIntoView({ block: "center" })` on a ref for each bubble. Matches are wrapped in a yellow highlight span, and Escape clears everything. It only searches what is loaded, so for long histories I'd add server-side search with PostgreSQL full-text search (a `tsvector` column and a GIN index).

---

## Calls (WebRTC: signalling, ICE, STUN and TURN)

### 14. Walk me through a call, from the click to the first frame of video.

The call buttons in `ChatHeader.jsx` dispatch `START_CALL` with the target id and `kind` (`voice` or `video`). `CallManager.jsx`, mounted once in `Main.jsx`, sees `outgoingCall` and runs `callUser`: `getUserMedia` (audio only for voice), a new `RTCPeerConnection` with Google's STUN server, `addTrack` for each track, `createOffer`, `setLocalDescription`, then `call-user` with the offer and `fromMeta: { name, kind }`. The callee gets `incoming-call` and sees `IncomingCallModal`. On Accept, `acceptIncoming` gets its own media, creates its connection, sets the offer as the remote description, creates an answer and sends `accept-call`; the caller applies the answer when `call-accepted` arrives. Meanwhile both sides send `ice-candidate` events as candidates are found, and when a path works, `ontrack` fires, `remoteStream` is set and the modal switches to "Connected" and starts the timer.

### 15. What is signalling, and why do you need a server if the call is peer-to-peer?

Two browsers can't find each other on their own. Before media can flow, they have to swap a session description (the offer and answer: codecs, media types) and ICE candidates (possible network addresses). WebRTC doesn't say how to send those, so I reuse my Socket.IO connection with five pairs of events. Once the connection is up, the server is out of the media path, so a call costs me no bandwidth.

### 16. What are ICE candidates, and what is trickle ICE?

A candidate is one way to reach a browser: a host address on the local network, a server-reflexive address (the public address that STUN reports), or a relay address on a TURN server. The browser starts gathering them after `setLocalDescription` and fires `onicecandidate` for each one. I send each candidate as soon as it is found, which is called trickle ICE, instead of waiting for all of them, so the call connects faster. Each side then tests pairs of candidates and keeps the best one that works.

### 17. Do you use STUN or TURN, and what breaks without TURN?

Only STUN: `stun:stun.l.google.com:19302` in `defaultIceServers`. STUN tells a browser its public address, which is enough when at least one side's network is friendly. Behind a symmetric NAT or a strict firewall, such as some office Wi-Fi or mobile networks, no direct path exists, and without a TURN relay the call stays on "Calling..." with no media. I saw this when a friend tried from office Wi-Fi. The fix is a TURN server (self-hosted coturn on a small VPS, or a paid service) with short-lived credentials made by my server; TURN relays the media and costs bandwidth, so the browser only uses it when nothing else works.

### 18. What happens if ICE candidates arrive before the peer connection exists?

That is a weak spot today. The caller starts sending candidates right after `setLocalDescription`, but the callee only creates its connection when they press Accept. `handleIce` in `CallManager.jsx` checks `pcRef.current`, so those early candidates are dropped. Calls still connect on most networks, because the callee's own candidates reach the caller and the checks find a path, but it is fragile. The fix is to queue incoming candidates in a ref until `setRemoteDescription` is done, then add them all.

### 19. How do mute and camera-off work? Why not stop the track?

They flip `track.enabled` on the local stream's audio or video tracks. A disabled track sends silence or black frames, and the connection keeps running with no renegotiation. Stopping the track would end it for good, and bringing it back would need `replaceTrack` or a new offer. The voice-call modal also has a speaker button, but today it only changes its own look: on phones a web page can't choose between the earpiece and the loudspeaker, and on desktop I'd use `setSinkId` to pick an output device.

### 20. What happens if someone rejects, hangs up or closes the tab mid-call?

Reject sends `reject-call`; the caller gets `call-rejected` and runs `cleanupCall`. Hanging up sends `end-call` to the other side, and both run `cleanupCall`, which closes the connection, stops every track (so the camera light goes off) and clears the call state. Closing the tab sends nothing, so the other person stays on a frozen call. The fix is to watch `pc.onconnectionstatechange` and clean up after a few seconds of `disconnected` or `failed`, and to have the server tell the call partner when a socket disconnects.

**Follow-up: any other known gap?** `endCall` picks the partner from `currentChatUser`, so if the callee has a different chat open, `end-call` goes to the wrong person, and the call screens show that chat's name and photo. I'd store the peer's id and name in a ref when the call starts and use that everywhere.

### 21. Why peer-to-peer, and not a media server like LiveKit or mediasoup?

Calls are one to one, and for two people peer-to-peer has the lowest delay, costs nothing for media, and is private: the media is encrypted between the two browsers (DTLS-SRTP). For group calls, a mesh means each person uploads a copy of their video to every other person, which breaks down after about four people. Then I'd move to an SFU such as LiveKit, where each person uploads once. An SFU would also be the place for server-side recording or captions.

---

## Frontend

### 22. Why Next.js for what is mostly a single-screen app?

NextAuth plugs into an App Router route, so I got Google login without writing the OAuth flow. `next/image` resizes and lazy-loads Cloudinary images (allowed in `next.config.mjs` with `remotePatterns`), `next/font` loads Inter, and file-based routing gives me `/login`, `/onboarding` and `/profile`. It also deploys to Vercel in one step. To be fair, most components are client components because chat is interactive, so a Vite single-page app would also have worked.

### 23. Why do you load some components with `dynamic(..., { ssr: false })`?

`CallManager`, `VoiceMessage` and `CaptureAudio` use browser-only APIs: `RTCPeerConnection`, `navigator.mediaDevices`, `MediaRecorder` and wavesurfer.js, which touches `window` and the Web Audio API. If Next.js renders them on the server, they crash with errors like "window is not defined". Loading them only in the browser fixes that, and it also keeps that code out of the first JavaScript bundle.

### 24. How do voice notes work, from the mic to the waveform?

The mic button in `MessageBar.jsx` swaps the input for `CaptureAudio.jsx`. It calls `getUserMedia({ audio: true })`, collects `MediaRecorder` chunks in `ondataavailable`, counts seconds, and supports pause, resume, stop, a preview and delete. On send, it adds a temporary message with a `temp_id`, a local object URL and the status `sending`, then posts a `FormData` with the file to `/api/messages/add-audio-message`. The server takes the file from memory with multer and uploads it to Cloudinary as mp3. When the row comes back, `UPDATE_MESSAGE` replaces the temporary message by its `temp_id`; on failure `REMOVE_MESSAGE` takes it out. `VoiceMessage.jsx` draws it with WaveSurfer (rounded 3 px bars, the played part in blue), reads the length on `ready` and the current time on `audioprocess`, and destroys the instance on unmount.

**Follow-up: why are voice notes optimistic but text messages aren't?** An upload takes seconds, so waiting would feel broken; a text save takes a fraction of a second, so waiting for the real row keeps things simple. On a slow network text does feel a little late, so the next step is optimistic text too, using the `failed` state that `MessageStatus.jsx` already draws.

### 25. How did you build the design system and the dark theme?

All design tokens live in `client/src/app/globals.css` inside a Tailwind v4 `@theme` block: colours (`background`, `card`, `primary` ink `#171717`, `muted`, `brand` `#3f5bff`, `tick` `#34b7f1`, `success`, `destructive`), radii (`bubble`, `card`, `sheet`), shadows (`lift`, `lift-soft`, `float`, `ink`, `end`, `accept`) and two easing curves. The `.dark` class sets the same variables to dark values, and `@custom-variant dark` ties `dark:` to that class instead of the OS setting. `ThemeProvider.jsx` saves the choice in `localStorage` under `instant-theme`, and a small inline script in `layout.js` adds the class before the first paint. Components only use tokens like `bg-card` and `text-muted-foreground`, so both themes work without extra code. I took the tokens from the pitch video I made for the app and restyled the UI to match it.

### 26. How did you use framer-motion without making the app feel slow?

Message bubbles rise in with a small fade, lift and scale over 0.32 s on one easing curve, grown from the speaker's corner. The stagger is `index * 0.02` but capped at 0.3 s, so opening a long chat doesn't become a slow cascade. Chat list rows stagger by 0.04 s, the unread badge springs in, the in-chat search bar slides in on a spring, and the call screens use `AnimatePresence` and pulsing rings. Simple press effects are a CSS class (`.press`) instead of JavaScript. `globals.css` turns CSS animations off for `prefers-reduced-motion`; doing the same for framer-motion with `useReducedMotion` is still to do.

### 27. How does the layout work on phones?

`Main.jsx` and `ChatList.jsx` track the window width. Under 1024 px the chat list fills the screen; opening a chat hides it, and `ChatHeader` shows a back arrow that clears the open chat. On desktop it is two cards side by side on the `.canvas` background. Both components add their own resize listener, so a shared `useIsNarrow` hook would be a small clean-up.

---

## Backend and APIs

### 28. How is the Express app put together?

`src/index.js` adds CORS, `cookie-parser` and `express.json()`, checks the database with `SELECT 1` before it starts listening, mounts the public `/api/auth` routes, then `app.use("/api", authMiddleware)` protects everything after it. Each route file maps URLs to a controller, controllers check the input and call functions in `db/helpers.js`, and every response has the same shape, `{ success, message, data }`, from `sendResponse` and `apiError` in `utils/apiResponse.js`. On the client, the axios response interceptor returns `response.data`, so components read `res.data.messages` and so on.

### 29. How do photo uploads work?

`PhotoPicker` is a hidden file input with `accept="image/*"`. The chosen file goes in a `FormData` as `image` to `/api/messages/add-image-message`. multer uses `memoryStorage`, so the file is a buffer in `req.file`; `uploadFromBuffer` in `utils/cloudinary.js` pipes it with streamifier into `cloudinary.uploader.upload_stream` (folder `instant-chat/images`). The `secure_url` is saved as a message of type `image`, and `ImageMessage.jsx` shows it with `next/image`. Memory storage means no temporary files on the server's disk, but there is no size limit yet, so the next step is `limits: { fileSize }` plus a type check, or signed uploads straight from the browser to Cloudinary.

### 30. Why upload audio to Cloudinary as "video" with format mp3?

Cloudinary files audio under `resource_type: "video"`. Chrome's MediaRecorder produces webm with Opus, and Safari has not always played webm well. Asking Cloudinary for `format: "mp3"` converts the file once on upload, so the URL plays in every browser and wavesurfer can decode it. The price is a little extra time on upload.

### 31. How do you handle errors on the server and the client?

On the server, `asyncHandler` wraps the async controllers so a thrown error goes to `next()`. Known problems return `apiError` with a clear message and status: 400 for missing fields, 404 when the user doesn't exist, 500 when an upload fails. `query()` in `db/helpers.js` logs the SQL and its parameters before re-throwing. On the client, the axios interceptor handles 401 by clearing `localStorage`, calling NextAuth's `signOut` and sending the user to `/login`. What's missing is a final Express error handler that always answers with JSON, and toasts in the UI when a send fails (the toast hook is already in `hooks/use-toast.js`).

---

## Database

### 32. What does the schema look like?

`users` has `id`, a unique `email`, `name`, `about`, `profile_image` and `created_at`. `messages` has `id`, `sender_id` and `receiver_id` (both users), `type` (`text`, `image` or `audio`), `message` (the text, or the Cloudinary URL for media), `message_status` (`sent`, `delivered` or `read`) and `created_at`. Ids are integers, which is why the controllers `parseInt` them. To be honest, `server/src/db/schema.sql` is an early draft (only `users`, with UUID ids, and no `messages`), and `server/generated/prisma` is left over from my first setup. The live tables were created by hand, so adding a real migration tool (node-pg-migrate) is first on my backend list.

### 33. Explain the query behind the chat list.

It is `getConversationsForUser` in `db/helpers.js`, one SQL query. A subquery takes every message I sent or received, works out the other person with a `CASE`, and groups by them with `MAX(created_at)`. It joins `messages` back on that pair and time to get the last message's text, type, status and sender, joins `users` for the name and photo, and left-joins an unread count (messages to me that aren't `read`, grouped by sender). It is ordered by the last message time, so the whole list comes back in one round trip.

**Follow-up: any weakness?** If two messages in a chat had exactly the same `created_at`, the join would return two rows for that chat; picking the last message by id (or `DISTINCT ON`) fixes that.

### 34. What indexes does this need?

Right now only the primary keys and the unique email, which is fine with a few thousand messages. I'd add `(sender_id, receiver_id, created_at)` for loading a chat and building the list, and a partial index on `(receiver_id, sender_id) WHERE message_status <> 'read'` for unread counts. Longer term, a `conversations` table with `conversation_id` on each message turns most of this into one index on `(conversation_id, created_at DESC)`.

### 35. How do you load messages, and what would you change?

`getMessagesBetweenUsers` runs `ORDER BY created_at ASC LIMIT 100 OFFSET 0`. In a chat with more than 100 messages, that returns the oldest 100, not the newest, which is a real bug. The fix is keyset pagination: load the newest 50 with `ORDER BY created_at DESC, id DESC`, reverse them on the client, and load older ones on scroll-up with `WHERE (created_at, id) < ($1, $2)`. Keyset beats `OFFSET` because new messages don't shift the pages and the database doesn't scan skipped rows. Marking as read also runs one `UPDATE` per message with `Promise.all`; one statement with `WHERE sender_id = $2 AND receiver_id = $1 AND message_status <> 'read'` does the same job.

### 36. Why plain SQL with `pg`, and not Prisma or another ORM?

I started with Prisma (the generated client is still in `server/generated/prisma`) and moved to node-postgres. The conversation-list query is easier to write and check in SQL, and Prisma 7 added a driver adapter and a generate step for little gain in an app with two tables. Every query uses `$1`-style placeholders, never string building, so SQL injection is covered. The cost is no type safety and no migrations, which is why a migration tool is the first fix, and the leftover Prisma folder should go.

---

## Auth and security

### 37. How does login work, end to end?

NextAuth 4 with the Google provider runs at `client/src/app/api/auth/[...nextauth]/route.js`, using JWT sessions that last 30 days. Its `jwt` callback keeps Google's `access_token`, and the `session` callback exposes it as `session.accessToken`. The axios request interceptor in `utils/api.js` reads the session with `getSession()` and sends `Authorization: Bearer <token>`. On the server, `AuthMiddleware.js` calls Google's `tokeninfo` endpoint with that token; if Google returns an email, it sets `req.user`, and controllers find the user by email. After Google redirects back, the login page calls `POST /api/auth/check-user` to send the user home or to onboarding.

### 38. Why check Google's token on every request instead of issuing your own JWT?

It kept the server simple: no shared secret between Next.js and Express, and no token-signing code. The costs are an extra call to Google on every API request (roughly 100 to 200 ms), a dependency on Google being up, and Google's rate limits. There is also an expiry problem: Google access tokens last about an hour, NextAuth's session lasts 30 days, and I don't refresh the access token. After an hour the API returns 401 and the interceptor signs the user out. The fix is either refresh-token rotation in the `jwt` callback, or verifying with Google once and then issuing my own short-lived JWT that the server checks locally.

### 39. You switched from cookies to an Authorization header. Why?

The client is on Vercel and the server is on another domain. Cross-site cookies need `SameSite=None; Secure`, credentialed CORS, and browsers block more and more third-party cookies. A bearer header works across origins and isn't sent automatically, so CSRF isn't a concern. The trade-off is that JavaScript can read the token, which makes XSS more serious; React escapes message text, and the only `dangerouslySetInnerHTML` in the app is the theme script in `layout.js`.

### 40. What security gaps do you know about, and how would you fix them?

The biggest: the server trusts `from` and `to` in request bodies and the `:from/:to` in `get-messages`, so a logged-in user could send as someone else or read another pair's chat. The fix is to look up the user once in the middleware and use `req.user.id`, never a client-sent id. Second, sockets aren't authenticated, so anyone could emit `add-user` with another person's id and receive their messages and calls. Smaller ones: Express CORS allows `*`, `onboard-user` is public and takes the email from the body, multer has no size or type limits, and there is no rate limiting. I'd fix the first two before anything else, because they are real data exposure.

### 41. How would you authenticate the socket connection?

On the client, `io(URL, { auth: { token } })`, with `auth` as a function so every reconnect sends the latest token. On the server, `io.use(async (socket, next) => { ... })` verifies the token the same way as the HTTP middleware, finds the user, stores `socket.data.userId` and calls `next()`, or `next(new Error("unauthorized"))`. Then the connection handler joins `user:<id>` and ignores any id the client sends. Every relay becomes `io.to("user:" + to).emit(...)`, which also fixes the one-tab limit.

---

## Performance and scaling

### 42. How much load can this handle today?

It is one Node process, and I've tested it with about 8 to 10 friends at once with no problems. The first things to break would be the `tokeninfo` call on every request, the in-memory `onlineUsers` map (one server only), presence broadcast to every user, and loading 100 messages with one `UPDATE` per unread message. For a portfolio app that is fine, and I know the order I'd fix them in. Caching `tokeninfo` results by token for their remaining lifetime is the cheapest win.

### 43. How would you scale Socket.IO across several servers?

The map only knows sockets on its own process, so I'd replace it with rooms per user and add `@socket.io/redis-adapter`, so `io.to(room).emit` reaches sockets on any server. The load balancer needs sticky sessions, because the HTTP long-polling transport sends several requests during the handshake (or I force the WebSocket transport). Presence would move to Redis with a time-to-live. Each instance has its own `pg` pool (10 connections by default), so I'd also watch Postgres' connection limit.

### 44. What did you do for front-end performance?

Heavy browser-only code (wavesurfer, the recorder, WebRTC) is loaded with dynamic imports, Cloudinary photos go through `next/image`, the bubble stagger is capped, and each WaveSurfer instance is destroyed on unmount so many voice notes don't leak memory. Next, I'd virtualise the message list (for example with react-virtuoso) for long chats, load `emoji-picker-react` only when the picker opens (today `MessageBar.jsx` imports it up front), and draw waveforms only for voice notes on screen.

---

## Deployment

### 45. How is it deployed?

The client is on Vercel (`instant-cyan-psi.vercel.app`, which is in the Socket.IO CORS list). The server runs as a long-lived Node service (`npm start` runs `node src/index.js`) on Render, with a managed PostgreSQL that needs SSL; `db/index.js` turns SSL on when `NODE_ENV` is `production`. The client needs `NEXT_PUBLIC_BASE_API_URL`, the Google client id and secret, and `NEXTAUTH_SECRET`; the server needs `DATABASE_URL`, the Cloudinary keys and `PORT`. All of them live in `.env` files that git ignores, along with the Firebase service-account JSON. The free tier sleeps, so the first request can be slow; `GET /` answers "Instant Server is running" as a quick check, and axios has a 10-second timeout.

### 46. Why not put the server on Vercel too?

Vercel functions are short-lived and can't keep a WebSocket open for minutes, and Socket.IO needs one process that stays up and remembers who is online. So the server lives on its own. The other choice was a hosted real-time service like Pusher or Ably, but I wanted to own the signalling and understand it.

### 47. What went wrong when you deployed?

CORS, twice. Express's `cors` and Socket.IO have separate CORS settings, so REST calls worked on the live site but the socket failed until I added the Vercel origin to the Socket.IO list. I also had the socket and axios pointing at slightly different URLs, so I made both read `NEXT_PUBLIC_BASE_API_URL`. And I added the `SELECT 1` check before `listen`, so a wrong `DATABASE_URL` fails at start-up instead of on the first user's request.

---

## Testing

### 48. How did you test it?

By hand, to be honest; there are no automated tests yet. I ran two browsers side by side (Chrome and an incognito window, or Chrome and Firefox) with two Google accounts and went through a checklist: text, photo, voice note, ticks, online and offline when a tab closes, search, and voice and video calls with accept, reject and hang-up. For calls across networks, I used my phone on mobile data. I used the network tab's throttling to check slow uploads and the voice note spinner.

### 49. How do you debug WebRTC?

`chrome://webrtc-internals` shows the ICE candidate pairs, which pair was picked, bytes sent and received, and codecs; Firefox has `about:webrtc`. I log the ICE connection state, and comparing the same Wi-Fi with a phone hotspot quickly shows a NAT problem. When voice calls were silent, webrtc-internals showed audio bytes arriving, which told me the problem was playback, not the network.

### 50. What tests would you write first?

API tests with Supertest against a test database, for the status rules: `delivered` when the receiver is online, `sent` when not, and `get-messages` marking messages `read`. A Socket.IO test with two socket.io-client instances, checking that `send-msg` reaches the right user and only them. Unit tests for the reducer, such as `UPDATE_MESSAGE` replacing a temporary message by `temp_id`. Then Playwright with two browser contexts for the ticks flow, and a call using Chrome's fake media devices (`--use-fake-device-for-media-stream`).

---

## Bugs I fixed

### 51. Photos and voice notes always showed one tick, even when the other person was online.

Text messages showed two grey ticks correctly, so the online check worked in general. Text is sent as JSON, so `to` arrived as a number, the same type as the keys in `onlineUsers`. Photos and voice notes are multipart form data, and multer gives every field as a string, so `onlineUsers.has("7")` was false against the key `7`, and the message was saved as `sent`. I fixed it in `addImageMessage` and `addAudioMessage` by calling `parseInt` on the ids before the lookup and the insert.

### 52. Unread badges never appeared in the chat list.

The SQL in `getConversationsForUser` names its columns `unreadCount`, `partnerId` and `lastMessageAt`, but PostgreSQL folds unquoted names to lowercase, so the rows came back with `unreadcount`, `partnerid` and `lastmessageat`. My component was reading the camelCase names and getting `undefined`. I fixed it in `ChatLIstItem.jsx` by reading the lowercase names (`data.unreadcount`, `data.lastmessageat`, and `data.partnerid` with the camelCase name as a fallback). The cleaner fix is to quote the aliases in SQL and cast the count with `::int`, because `pg` also returns `COUNT` as a string.

### 53. People showed as offline after the server restarted.

The client used to emit `add-user` once, right after creating the socket. When the server restarted or the network dropped, socket.io-client reconnected with a new socket id, but nobody told the server, so the user was missing from `onlineUsers`: they looked offline, and messages and calls to them went nowhere. I moved the `add-user` emit into the `connect` handler in `Main.jsx`, which runs on every reconnect.

### 54. Voice calls connected, but nobody could hear anything.

Video calls worked because the remote stream was attached to a `<video>` element, but the voice call screen had no media element at all, so the audio arrived and was never played. `chrome://webrtc-internals` showed audio bytes coming in, which pointed me at playback. I added a hidden `<audio autoPlay>` element for the remote stream in `VoiceCallModal.jsx`; my own stream goes to a separate element that is `muted`, so I don't hear myself.

### 55. Messages showed twice, and the incoming-call screen fired twice in development.

React Strict Mode runs effects twice in development, so without clean-up I had two sockets and two sets of listeners. Each `msg-receive` added the message twice, and each `incoming-call` was handled twice. Now the effect in `Main.jsx` disconnects its socket on clean-up, `CallManager.jsx` removes each handler with `s.off`, and `ChatHeader.jsx` removes its presence listeners when the chat changes. It was a development-only symptom of a real leak, because switching users would also have stacked listeners.

### 56. Pressing Send while still recording sent an empty voice note.

`MediaRecorder.stop()` doesn't finish at once: the last chunk arrives in `ondataavailable` and then `onstop` fires. `handleSend` built the blob straight after calling `stop()`, so the chunks array could still be empty. My fix was to wait 150 ms before building the blob, which works but is a timing guess. The proper fix is to wrap `stop()` in a promise that resolves inside `onstop`, and build the blob there.

### 57. Any smaller UI bugs?

The theme flashed light on load for dark-mode users, because the class was only added after React hydrated; the inline script in `layout.js` now sets it before the first paint, with `suppressHydrationWarning` on `<html>`. The call timer counted while the phone was still ringing; now it only starts once `remoteStream` exists. And the chat didn't always land at the bottom when opening, because I scrolled before the bubbles were laid out; `ChatContainer.jsx` now sets `scrollTop` inside `requestAnimationFrame`.

---

## Challenges

### 58. What was the biggest technical challenge?

Making WebRTC behave inside React. The peer connection and the local stream must be the same objects across many socket handlers and must not cause re-renders, so they live in refs (`pcRef`, `localStreamRef`), while only what the UI shows (`remoteStream`, `callOpen`) is state. The order of steps is strict: you can't add an answer before your offer is set, or a candidate before the remote description. Clean-up had to cover every exit: reject, hang-up and errors. And it is hard to test, because the bugs only show up on certain networks.

### 59. Tell me about a stale-closure problem.

Socket listeners are registered once, so they see the variables from the render they were created in. In `CallManager.jsx` I avoided this by reading the connection through `pcRef.current`, which is always current. Where it still bites is the `msg-receive` listener in `Main.jsx`: it adds every incoming message to the open chat without checking who sent it, so if I'm in a chat with B and C messages me, C's message shows in B's chat until I switch. The fix is to keep the open chat in a ref (or check in the reducer), add the message only if the sender matches, and otherwise bump that chat's unread count in the list, which also needs the chat list to update live instead of fetching once.

### 60. What was hard about the voice note recorder?

It has many states in one small bar: recording, paused, stopped with a preview, playing the preview, uploading, and failed. Each needs the right buttons, and the timer must stop when paused. The microphone also has to be released in every path (delete, send, unmount), or the browser keeps showing the red recording dot. I handled it with refs for the recorder, stream, timer and chunks, and a clean-up in the effect that stops all tracks.

---

## Trade-offs and decisions

### 61. Why Cloudinary and not S3?

Cloudinary gives me upload, a CDN, image resizing and audio conversion (webm to mp3) in one service with a free tier. With S3 I'd need my own conversion with ffmpeg and a CDN in front. At a large scale S3 would be cheaper, and Cloudinary's free tier has limits. The next step either way is signed uploads straight from the browser, so files don't pass through my server's memory.

### 62. Why Google-only login, and what was the Firebase detour?

Google-only login means no passwords to store, no email verification, and a faster start for users, who also arrive with a name and photo. The downside is that people without a Google account can't join. I first wired up Firebase Auth (its client config is still in `client/src/config/firebase.js`, and `firebase-admin` is still set up on the server), then moved to NextAuth because sessions fit Next.js more naturally and the server only needs to check one kind of token. That Firebase code is unused now and should be removed.

### 63. Why store the media URL in the same `message` column as text?

It keeps one row per message and needs no joins: the `type` column says how to read `message`. The limits show quickly, though: a photo can't have a caption, and there is nowhere to keep a voice note's length, an image's size, or a transcript. My plan is a `meta` JSONB column for those details, which the AI features on the roadmap need anyway.

---

## What I'd do next

### 64. What would you fix first?

In this order: take the user id from the verified token and authenticate the socket (data safety); load the newest messages first with keyset pagination; route `msg-receive` to the right chat and update the chat list live; live read receipts with a `messages-read` event; queue early ICE candidates, add a TURN server and watch the connection state; and a real migration tool. Two smaller bugs are on the list too: picking an avatar file in onboarding sends a temporary `blob:` URL that the server can't upload (the profile page reads the file as a data URL, which is the fix), and edits on the profile page only change local state because there is no update route yet.

### 65. How would you add group chats?

A `conversations` table (direct or group, title, avatar) and `conversation_members` (user, role, `last_read_message_id`), with `conversation_id` on every message. Each conversation becomes a Socket.IO room, so sending is one `io.to("conv:" + id).emit`. Read ticks change meaning in a group: per-member read state, with blue ticks when everyone has read it. Group calls would need an SFU, as I said earlier. `ChatGroupContainer.jsx` is already there as an empty placeholder.

### 66. Which features are next, and why those?

They are in `FEATURES-TO-BUILD.md`: Catch me up (300 unread messages become 3 lines, each linked to the real message), clean voice notes (pauses and noise removed, with a one-line summary), live translation (messages, and captions on calls), call recaps (the plan and who does what, posted after a call), plan cards (a long planning thread becomes one plan everyone votes on), and hold-to-talk (a walkie-talkie). They all solve one problem: in a busy group chat, someone always gets left behind. I'd build the groundwork first: groups, socket auth, a `meta` column and a small AI module on the server.

### 67. How would you add AI features without hurting privacy or cost?

All AI calls stay on the server, in one module, so keys never reach the browser and I can log every call's tokens and cost. Each feature asks the model for structured JSON that I validate, and every summary line has to point at a real message id, so it can't invent links. Anything that sends audio away from the peer-to-peer path, like call captions and recaps, is opt-in for everyone on the call and clearly shown on screen. Results are cached in the database (a translation is done once per message and language), and there are per-user daily limits.

---

## Behavioural questions about this project

### 68. Why did you build Instant?

I wanted to build something real-time from the ground up, not just CRUD screens: sockets, file uploads and peer-to-peer calls in one app I use with friends. A chat app is easy to explain, but hard to do well, because of ticks, presence, reconnection and calls. It made me learn how WebRTC works under the hood instead of using a calling SDK. It also gave me a base to try product ideas, like the AI features on the roadmap.

### 69. Tell me about a time you were stuck and how you got unstuck.

The silent voice calls. Video calls worked, voice calls connected with a running timer, but there was no sound, and nothing showed in the console. I opened `chrome://webrtc-internals` and saw audio bytes arriving on both sides, so the network and the connection were fine. That narrowed it to playback, and I realised the voice screen had no element playing the remote stream. Since then I look for a tool that splits the problem in half before I start guessing.

### 70. Tell me about a time you changed your approach.

Three times in this project, and the commit history shows each one. I moved from Firebase Auth to NextAuth when sessions in Next.js got messy, from cookies to an Authorization header when the client and server ended up on different domains, and from Prisma to plain SQL when the chat-list query was clearer in SQL. Each time I changed when the old choice was costing me more than the switch would. What I'd do differently is clean up after each switch; the Firebase config and the Prisma folder are still in the repo, and I'd also add migrations and tests for the status rules from day one.
