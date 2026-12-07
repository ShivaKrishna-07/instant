import { useStateProvider } from "@/context/StateContext";
import { reducerCases } from "@/context/constants";
import { calculateTime } from "@/utils/CalculateTime";
import React, { useEffect, useRef, useState } from "react";
import MessageStatus from "../common/MessageStatus";
import ImageMessage from "./ImageMessage";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
const VoiceMessage = dynamic(() => import("./VoiceMessage"), {
  ssr: false,
});

// helpers for grouping and formatting
const isSameDay = (a, b) => {
  if (!a || !b) return false;
  const da = new Date(a);
  const db = new Date(b);
  return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate();
};

const getDateLabel = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const msgStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const yesterdayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).getTime();

  if (msgStart === todayStart) return "Today";
  if (msgStart === yesterdayStart) return "Yesterday";
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
};

const formatTime24 = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
};

function ChatContainer() {
  const [
    { messages, currentChatUser, userInfo, searchQuery, searchMatches, searchIndex },
    dispatch,
  ] = useStateProvider();

  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const messageRefs = useRef([]);
  const [, setLocal] = useState();

  const scrollToBottom = () => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    } else {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    const id = requestAnimationFrame(scrollToBottom);
    return () => cancelAnimationFrame(id);
  }, [messages]);

  useEffect(() => {
    if (!searchQuery) {
      dispatch({ type: reducerCases.SET_SEARCH_RESULTS, matches: [] });
      dispatch({ type: reducerCases.SET_SEARCH_INDEX, index: 0 });
      return;
    }

    const q = searchQuery.toLowerCase();
    const found = [];

    messages.forEach((m, idx) => {
      if (m.type === "text" && m.message?.toLowerCase().includes(q)) {
        found.push(idx);
      }
    });

    dispatch({ type: reducerCases.SET_SEARCH_RESULTS, matches: found });
    dispatch({ type: reducerCases.SET_SEARCH_INDEX, index: 0 });
    setLocal(found.length);
  }, [searchQuery, messages]);

  useEffect(() => {
    if (!searchMatches?.length) return;
    const ref = messageRefs.current[searchMatches[searchIndex]];
    ref?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [searchIndex, searchMatches]);

  return (
    <div
      ref={messagesContainerRef}
      className="h-[80vh] w-full relative grow overflow-auto custom-scrollbar"
    >
      <div className="px-3 sm:px-5 py-5 relative z-40">
        <div className="flex flex-col gap-1.5">
          {messages.map((message, index) => {
            const prev = messages[index - 1];
            const showDateHeader =
              index === 0 || !isSameDay(prev?.created_at, message?.created_at);

            return (
              <React.Fragment key={message.id || message.temp_id || index}>
                {showDateHeader && (
                  <div className="sticky top-0 z-30 flex justify-center py-2.5">
                    <div className="glass px-3 py-1 rounded-full text-xs font-semibold text-muted-foreground shadow-card">
                      {getDateLabel(message?.created_at)}
                    </div>
                  </div>
                )}

                <MessageBubble
                  refEl={(el) => (messageRefs.current[index] = el)}
                  message={message}
                  index={index}
                  currentChatUser={currentChatUser}
                  userInfo={userInfo}
                  searchQuery={searchQuery}
                />
              </React.Fragment>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>
    </div>
  );
}

export default ChatContainer;

function MessageBubble({
  message,
  refEl,
  currentChatUser,
  userInfo,
  searchQuery,
  index,
}) {
  const isIncoming = message.sender_id === currentChatUser.id;
  const isHighlighted =
    searchQuery &&
    message.message?.toLowerCase().includes(searchQuery.toLowerCase());

  const renderHighlightedText = () => {
    if (!isHighlighted) return message.message;

    const parts = [];
    const text = message.message;
    const q = searchQuery.toLowerCase();
    let start = 0;
    let idx = text.toLowerCase().indexOf(q);

    while (idx !== -1) {
      if (idx > start) parts.push(text.slice(start, idx));
      parts.push(
        <span key={idx} className="bg-[#fde047] text-[#171717] rounded-[4px] px-0.5 -mx-0.5 shadow-[0_0_0_2px_rgba(234,179,8,0.35)]">
          {text.slice(idx, idx + q.length)}
        </span>
      );
      start = idx + q.length;
      idx = text.toLowerCase().indexOf(q, start);
    }

    if (start < text.length) parts.push(text.slice(start));
    return parts;
  };

  return (
    <motion.div
      ref={refEl}
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.32, delay: Math.min(index * 0.02, 0.3), ease: [0.22, 1, 0.36, 1] }}
      style={{ transformOrigin: !isIncoming ? "100% 100%" : "0% 100%" }}
      className={`flex ${!isIncoming ? "justify-end" : "justify-start"}`}
    >
      {/* TEXT: yours in ink, theirs in muted, a square corner on the speaker's side; time and ticks float in */}
      {message.type === "text" && (
        <div
          className={`max-w-[75%] relative px-3.5 pt-2 pb-1.5 rounded-bubble break-words whitespace-normal ${
            !isIncoming
              ? "bg-primary text-primary-foreground rounded-br-[4px]"
              : "bg-muted text-foreground rounded-bl-[4px]"
          }`}
        >
          <p className="text-[15px] font-medium leading-[1.35] tracking-[-0.01em]">
            {renderHighlightedText()}

            {/* timestamp + status, floated into the last line */}
            <span className="float-right ml-2.5 mt-[5px] inline-flex items-center gap-1 leading-none">
              <span className={`text-[11px] font-semibold tabular-nums ${!isIncoming ? "opacity-60" : "text-muted-foreground"}`}>{formatTime24(message.created_at)}</span>
              {message.sender_id === userInfo.id && (
                <span className="flex items-center">
                  <MessageStatus status={message.message_status} />
                </span>
              )}
            </span>
          </p>
        </div>
      )}

      {/* IMAGE */}
      {message.type === "image" && (
        <ImageMessage
          message={message}
          userInfo={userInfo}
          currentChatUser={currentChatUser}
        />
      )}

      {/* AUDIO */}
      {message.type === "audio" && (
        <VoiceMessage
          message={message}
          userInfo={userInfo}
          currentChatUser={currentChatUser}
        />
      )}

      {/* Outgoing avatar spacer */}
      {!isIncoming && <div className="w-1 h-8 invisible" />}
    </motion.div>
  );
}
