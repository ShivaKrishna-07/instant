import React from "react";
import { FaSpinner } from "react-icons/fa";
import { Check, CheckCheck, AlertCircle } from "lucide-react";

// Ticks as in the film: one tick sent, two grey delivered, two blue read. Grey ticks take the text colour
// around them at 60%, so they read on both the ink bubble and the white list.
function MessageStatus({ status }) {
  if (status === "sending") return <FaSpinner className="text-xs animate-spin opacity-60" />;
  if (status === "failed") return <AlertCircle size={15} strokeWidth={2.6} className="text-destructive" />;
  if (status === "sent") return <Check size={15} strokeWidth={2.6} className="opacity-60" />;
  if (status === "delivered") return <CheckCheck size={15} strokeWidth={2.6} className="opacity-60" />;
  if (status === "read") return <CheckCheck size={15} strokeWidth={2.6} className="text-tick" />;

  return null;
}

export default MessageStatus;
