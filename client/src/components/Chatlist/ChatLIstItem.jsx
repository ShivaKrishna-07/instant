import React from "react";
import { motion } from "framer-motion";
import { useStateProvider } from "@/context/StateContext";
import { reducerCases } from "@/context/constants";
import { calculateTime } from "@/utils/CalculateTime";
import MessageStatus from "../common/MessageStatus";

function ChatLIstItem({ data, isContactPage = false }) {
  const [{ userInfo, currentChatUser, contactsPage }, dispatch] = useStateProvider();

  const partnerId = data?.partnerid || data?.partnerId || data?.id;
  const isActive = currentChatUser?.id === partnerId;

  const handleContactClick = () => {
    if (isActive) return;

    const chatUser = {
      id: partnerId,
      name: data?.name,
      profile_image: data?.profile_image,
    };

    dispatch({ type: reducerCases.SET_CURRENT_CHAT_USER, user: chatUser });
    if (contactsPage) dispatch({ type: reducerCases.SET_ALL_CONTACTS_PAGE });
  };

  const lastMessagePreview = (() => {
    if (!data) return "";
    if (data.type === "image") return "Image";
    if (data.type === "audio") return "Voice message";
    return data.message || data.about || "";
  })();

  const timeText = data?.lastmessageat ? calculateTime(data.lastmessageat) : "";
  const showStatus = data?.last_sender_id && userInfo?.id && data.last_sender_id === userInfo.id;

  // short relative time formatter (e.g., 2d, 1h, 15m, 30d)
  const shortRelative = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - d) / 1000); // seconds
    if (diff < 60) return `${diff}s`;
    const mins = Math.floor(diff / 60);
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d`;
    const months = Math.floor(days / 30);
    if (months < 12) return `${months}mo`;
    const years = Math.floor(months / 12);
    return `${years}y`;
  };

  const shortTimeText = data?.lastmessageat ? shortRelative(data.lastmessageat) : "";

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={handleContactClick}
      className={`group w-full px-3 py-2.5 flex items-center gap-3.5 rounded-[14px] transition-colors duration-200 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${isActive ? 'bg-muted' : 'hover:bg-muted/60'}`}
    >
      <div className="relative shrink-0">
        {data?.profile_image ? (
          // prefer simple <img> for server-provided urls
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={data.profile_image}
            alt={data.name}
            className="size-[52px] rounded-full bg-muted object-cover"
          />
        ) : (
          <div className="size-[52px] rounded-full bg-muted flex items-center justify-center">
            <span className="text-base font-bold text-muted-foreground">N</span>
          </div>
        )}

        {data?.unreadcount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 22 }}
            className="absolute -top-1 -right-2 min-w-6 h-6 px-1.5 bg-primary rounded-full flex items-center justify-center ring-[2.5px] ring-card"
          >
            <span className="text-xs font-extrabold tabular-nums text-primary-foreground">{data.unreadcount}</span>
          </motion.div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[15px] font-bold tracking-[-0.01em] text-foreground truncate">{data?.name}</span>
          <span className={`text-xs font-semibold tabular-nums shrink-0 ${data?.unreadcount > 0 ? 'text-foreground' : 'text-muted-foreground'}`}>{shortTimeText}</span>
        </div>

        <div className="flex items-center gap-1.5 mt-0.5">
          {showStatus && (
            <div className="flex-shrink-0 text-muted-foreground">
              <MessageStatus status={data.message_status} />
            </div>
          )}
          <p className="text-sm text-muted-foreground truncate">{lastMessagePreview}</p>
        </div>
      </div>
    </motion.button>
  );
}

export default ChatLIstItem;
