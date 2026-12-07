import { calculateTime } from "@/utils/CalculateTime";
import React from "react";
import MessageStatus from "../common/MessageStatus";
import Image from "next/image";

function ImageMessage({ message, userInfo, currentChatUser }) {
  const isIncoming = message.sender_id === currentChatUser.id;
  return (
    <div
      className={`p-1 rounded-bubble ${
        isIncoming
          ? "bg-muted text-foreground rounded-bl-[4px]"
          : "bg-primary text-primary-foreground rounded-br-[4px]"
      }`}
    >
      <div className="relative overflow-hidden rounded-[14px]">
        <Image
          src={message.message}
          alt="Shared image"
          width={300}
          height={300}
          className="rounded-[14px] object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02]"
        />
      </div>
      <div className="flex justify-end gap-1 items-center mt-1 px-1.5 pb-0.5">
        <span className={`text-[11px] font-semibold tabular-nums ${isIncoming ? "text-muted-foreground" : "opacity-60"}`}>
          {calculateTime?.(message.created_at) || ""}
        </span>
        {message.sender_id === userInfo.id && (
          <MessageStatus status={message.message_status} />
        )}
      </div>
    </div>
  );
}

export default ImageMessage;
