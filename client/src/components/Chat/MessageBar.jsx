import { reducerCases } from "@/context/constants";
import { useStateProvider } from "@/context/StateContext";
import apiClient from "@/utils/api";
import EmojiPicker from "emoji-picker-react";
import React, { useEffect, useRef, useState } from "react";
import { MdSend } from "react-icons/md";
import PhotoPicker from "../common/PhotoPicker";
import { FaMicrophone } from "react-icons/fa";
import dynamic from "next/dynamic";
import { Input } from "../ui/input";
import { motion } from "framer-motion";
import { Mic, Paperclip, Smile } from "lucide-react";
import { Button } from "../ui/button";
import { useTheme } from "@/components/ThemeProvider";

const CaptureAudio = dynamic(() => import("../common/CaptureAudio"), {
  ssr: false,
});

function MessageBar() {
  const [{ userInfo, currentChatUser, socket }, dispatch] = useStateProvider();
  const [message, setMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showAudioRecorder, setShowAudioRecorder] = useState(false);
  const emojiPickerRef = useRef(null);
  const fileInputRef = useRef(null);
  const { theme } = useTheme();

  // handle outside click for emoji picker
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(event.target) &&
        event.target.id !== "emoji-open"
      ) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [emojiPickerRef]);

  const sendMessage = async () => {
    if (message.trim() === "") return;

    try {
      const { data } = await apiClient.post("/messages/add-message", {
        message,
        from: userInfo.id,
        to: currentChatUser.id,
      });

      socket.current.emit("send-msg", {
        to: currentChatUser.id,
        from: userInfo.id,
        message: data.message,
      });

      dispatch({
        type: reducerCases.ADD_MESSAGE,
        newMessage: { ...data.message },
        fromSelf: true,
      });
      setMessage("");
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };
  const photoPickerChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);

      const formData = new FormData();
      formData.append("image", file);
      formData.append("from", userInfo.id);
      formData.append("to", currentChatUser.id);

      const { data } = await apiClient.post(
        "/messages/add-image-message",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      socket.current.emit("send-msg", {
        to: currentChatUser.id,
        from: userInfo.id,
        message: data.message,
      });

      dispatch({
        type: reducerCases.ADD_MESSAGE,
        newMessage: { ...data.message },
        fromSelf: true,
      });
    } catch (error) {
      console.error("Failed to send image:", error);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <motion.div 
    initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    className="border-t border-border min-h-[68px] px-3 sm:px-4 py-3 flex items-center gap-2 sm:gap-2.5 relative bg-surface shrink-0">
      {!showAudioRecorder ? (
        <>
          {isUploading && (
            <div className="glass absolute inset-0 flex items-center justify-center z-50 animate-fade">
              <div className="flex items-center gap-3 rounded-full bg-card px-4 py-2 shadow-lift-soft">
                <div className="animate-spin rounded-full h-5 w-5 border-[2.5px] border-muted border-t-primary"></div>
                <span className="text-sm font-semibold text-foreground">Uploading image...</span>
              </div>
            </div>
          )}
          {/* Left icons */}
          <div className="flex gap-5">
            
            <Button variant="icon" size="icon" className="shrink-0 w-9 h-9 sm:w-10 sm:h-10 text-muted-foreground">
              <Paperclip size={18} strokeWidth={2.2} className="sm:w-5 sm:h-5" />
            </Button>
          </div>

          {/* Input: a muted pill with the emoji button inside */}
          <div className="relative flex-1 h-10 flex items-center">
            <Input
              placeholder="Type a message..."
              className="h-10 rounded-full pl-4 pr-11 text-sm sm:text-[15px]"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <Button
              variant="icon"
              size="iconSm"
              className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 text-muted-foreground active:scale-90"
              title="Emoji"
              id="emoji-open"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            >

            <Smile
              size={18}
              strokeWidth={2.2}
              />
              </Button>
            {showEmojiPicker && (
              <div
              ref={emojiPickerRef}
              className="absolute bottom-full mb-4 right-0 z-40 overflow-hidden rounded-2xl shadow-lift animate-pop origin-bottom-right"
              >
                <EmojiPicker
                  onEmojiClick={(e) => setMessage(message + e.emoji)}
                  theme={theme === "dark" ? "dark" : "light"}
                  />
              </div>
            )}
          </div>
          <div className="flex w-[42px] items-center justify-center">
            <div>
              {message.trim() !== "" ? (
                <Button
                  variant="send"
                  size="icon"
                  title="Send"
                  onClick={sendMessage}
                  className="shrink-0 w-[42px] h-[42px] animate-pop"
                >
                  <MdSend className="ml-0.5" />
                </Button>
              ) : (
                <Button
                  variant="send"
                  size="icon"
                  onClick={() => setShowAudioRecorder(true)}
                  className="shrink-0 w-[42px] h-[42px] animate-pop"
                >
                  <Mic size={18} strokeWidth={2.4} />
                </Button>
              )}
            </div>
          </div>
          <PhotoPicker ref={fileInputRef} onChange={photoPickerChange} />
        </>
      ) : (
        <CaptureAudio hide={() => setShowAudioRecorder(false)} />
      )}
    </motion.div>
  );
}

export default MessageBar;
