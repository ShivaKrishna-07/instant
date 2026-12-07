import { calculateTime } from "@/utils/CalculateTime";
import React, { useEffect, useRef, useState } from "react";
import MessageStatus from "../common/MessageStatus";
import { FaPause, FaPlay, FaMicrophone } from "react-icons/fa";
import { FaSpinner } from "react-icons/fa";
import WaveSurfer from "wavesurfer.js";

function VoiceMessage({ message, userInfo, currentChatUser }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPlaybackTime, setCurrentPlaybackTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const waveformRef = useRef(null);
  const waveform = useRef(null);
  const isIncoming = message.sender_id === currentChatUser.id;

  useEffect(() => {
    if (waveformRef.current && message.message) {
      // The film's waveform: rounded bars, grey until played, then blue. Outgoing bars sit on ink (or on the
      // light bubble in dark mode), so they use a mid grey that reads on both.
      const wavesurfer = WaveSurfer.create({
        container: waveformRef.current,
        waveColor: isIncoming ? "#c4c4c4" : "rgba(163,163,175,0.6)",
        progressColor: "#4a9eff",
        cursorWidth: 0,
        barWidth: 3,
        barGap: 2,
        barRadius: 9,
        height: 30,
        responsive: true,
      });

      waveform.current = wavesurfer;

      wavesurfer.load(message.message);

      wavesurfer.on("ready", () => {
        setTotalDuration(wavesurfer.getDuration());
      });

      wavesurfer.on("audioprocess", () => {
        setCurrentPlaybackTime(wavesurfer.getCurrentTime());
      });

      wavesurfer.on("finish", () => {
        setIsPlaying(false);
      });

      return () => {
        if (wavesurfer && !wavesurfer.isDestroyed) {
          wavesurfer.stop();
          wavesurfer.destroy();
        }
      };
    }
  }, [message.message]);

  const handlePlayAudio = () => {
    if (waveform.current) {
      waveform.current.play();
      setIsPlaying(true);
    }
  };

  const handlePauseAudio = () => {
    if (waveform.current) {
      waveform.current.pause();
      setIsPlaying(false);
    }
  };

  const formatTime = (time) => {
    if (isNaN(time)) return "00:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <div
      className={`flex items-center gap-3 pl-2.5 pr-3.5 py-2.5 rounded-bubble ${
        isIncoming
          ? "bg-muted text-foreground rounded-bl-[4px]"
          : "bg-primary text-primary-foreground rounded-br-[4px]"
      } max-w-[85%] sm:max-w-[70%]`}
    >
      {/* Avatar with the mic badge */}
      <div className="relative flex-shrink-0">
        <img
          src={
            message.sender_id === currentChatUser.id
              ? currentChatUser?.profile_image || "/default_avatar.png"
              : userInfo?.profile_image || "/default_avatar.png"
          }
          alt="avatar"
          className="w-11 h-11 rounded-full object-cover bg-card"
        />
        <div className={`absolute -bottom-0.5 -right-0.5 w-5 h-5 grid place-items-center bg-tick rounded-full ring-2 ${isIncoming ? "ring-muted" : "ring-primary"}`}>
          <FaMicrophone className="text-white text-[9px]" />
        </div>
      </div>

      {/* Play / Pause / Loader */}
      <button
        onClick={isPlaying ? handlePauseAudio : handlePlayAudio}
        className={`press w-[38px] h-[38px] shrink-0 rounded-full flex items-center justify-center cursor-pointer hover:scale-105 ${
          isIncoming ? "bg-primary text-primary-foreground" : "bg-primary-foreground text-primary"
        }`}
      >
        {message.message_status === "sending" ? (
          <FaSpinner className="animate-spin text-sm opacity-80" />
        ) : isPlaying ? (
          <FaPause className="text-[13px]" />
        ) : (
          <FaPlay className="text-[13px] ml-0.5" />
        )}
      </button>

      {/* Waveform, then length on the left and time and ticks on the right */}
      <div className="flex flex-col gap-1 min-w-0">
        <div className="w-40 sm:w-48">
          <div ref={waveformRef} className="w-full" />
        </div>
        <div className={`flex items-center justify-between gap-3 text-xs font-semibold leading-none ${isIncoming ? "text-muted-foreground" : "text-primary-foreground"}`}>
          <span className={`tabular-nums ${isIncoming ? "" : "opacity-65"}`}>
            {formatTime(isPlaying ? currentPlaybackTime : totalDuration)}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className={`tabular-nums ${isIncoming ? "" : "opacity-65"}`}>
              {calculateTime?.(message.created_at) || ""}
            </span>
            {message.sender_id === userInfo.id && (
              <MessageStatus status={message.message_status} />
            )}
          </span>
        </div>
      </div>
    </div>
  );
}

export default VoiceMessage;
