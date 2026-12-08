# Instant

## About

Instant is a real-time chat app I built from scratch, with a Next.js 16 / React 19 client and an Express 5 server using Socket.IO and PostgreSQL. You sign in with Google and chat one to one: messages arrive instantly with WhatsApp-style ticks (sent, delivered, read), photos go to Cloudinary, and voice notes are recorded in the browser with pause and preview, then play on a waveform. Voice and video calls go straight from browser to browser over WebRTC; my server only passes the offer, answer and ICE candidates. It also has live online status, search inside a chat, and a light and dark theme built from one set of design tokens, with framer-motion animations throughout. Each part has one job: REST saves, sockets deliver, WebRTC carries the call.

## Interview notes

**What was the hardest part?**
The WebRTC calls. The order matters: the caller creates an offer, the other side answers, and both sides swap ICE candidates through my Socket.IO server until a path is found. In React I had to keep the `RTCPeerConnection` and the local stream in refs (`pcRef`, `localStreamRef` in `CallManager.jsx`), not in state, so every socket handler sees the same live object. Clean-up was just as important: closing the connection and stopping every track, or the camera light stays on.

**Tell me about a bug you fixed.**
Photos and voice notes always showed one grey tick, even when the other person was online, while text messages correctly showed two. Text is sent as JSON, so the receiver's id arrived as a number, but photos and voice notes are multipart form data (multer), where every field is a string. My check `onlineUsers.has(to)` compared the string `"7"` with the number key `7` in the Map, so it was always false and the message was saved as `sent`. I fixed it in `MessageController.js` by turning the ids into numbers with `parseInt` before the lookup and the insert.

**What's the most interesting feature?**
Voice notes. `CaptureAudio.jsx` records with MediaRecorder, and on send it shows the bubble at once with a temporary id and a spinner, then uploads the file. The server streams it from memory to Cloudinary and asks for mp3, so it plays in every browser, not only the ones that play webm. When the real row comes back, the reducer swaps the temporary message for it (`UPDATE_MESSAGE` by `temp_id`); if the upload fails, it removes it.

**Why this stack?**
Next.js gave me Google login through NextAuth, image optimisation for Cloudinary photos and an easy deploy on Vercel. The server is a separate Express app because Socket.IO needs a process that stays up and holds open connections, which serverless functions can't do. I used PostgreSQL with plain parameterised SQL (`pg`), because the chat list is one query with a `GROUP BY` and joins, and that is clearer in SQL than in an ORM.

**How do the read ticks work?**
Each message has a `message_status`. When it is saved, the server checks its in-memory map of online users: online means `delivered`, offline means `sent`. When the receiver opens the chat, `GET /api/messages/get-messages/:from/:to` marks every unread message sent to them as `read`, and `MessageStatus.jsx` draws the blue double tick.

**What would you improve next?**
First, security: take the user id from the verified token instead of the request body, and authenticate the socket connection. Then live read receipts (a `messages-read` socket event, so blue ticks appear without reloading), loading the newest messages first with keyset pagination, and a TURN server so calls work behind strict firewalls. After that, group chats, which the AI features on the roadmap need.

More questions with full answers: [INTERVIEW.md](INTERVIEW.md)

## Roadmap

The next features (Catch me up, clean voice notes, live translation, call recaps, plan cards and hold-to-talk) are planned in [FEATURES-TO-BUILD.md](FEATURES-TO-BUILD.md).
