"use client";
import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import Avatar from "../common/Avatar";
import { Search, Plus, MoreVertical } from "lucide-react";
import { BiLogOut } from "react-icons/bi";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import ChatListHeader from "./ChatListHeader";
import SearchBar from "./SearchBar";
import List from "./List";
import { useStateProvider } from "@/context/StateContext";
import ContactsList from "./ContactsList";

function ChatList() {
  const [{ contactsPage, currentChatUser, userInfo }] = useStateProvider();
  const [pageType, setPageType] = useState("default");
  const [isNarrow, setIsNarrow] = useState(false);
  const isMobile = pageType !== "default";
  const [searchQuery, setSearchQuery] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (contactsPage) {
      setPageType("all-contacts");
    } else {
      setPageType("default");
    }
  }, [contactsPage]);

  // Track narrow screen sizes so we can hide the sidebar when a chat is open
  useEffect(() => {
    const onResize = () => setIsNarrow(window.innerWidth < 1024);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    if (showMenu) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showMenu]);

  // Hide the sidebar on narrow screens when a chat is active so the chat fills the viewport
  const hideOnMobile = isNarrow && !!currentChatUser;

  return (
    <div className={`min-h-0 flex flex-col bg-card ${hideOnMobile ? 'hidden' : isNarrow ? 'absolute inset-0 z-40 w-full h-screen' : 'h-full w-80 xl:w-[22rem] rounded-card shadow-lift-soft overflow-hidden shrink-0'}`}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="px-4 pt-4 pb-3 shrink-0"
      >
        <div className="flex items-center justify-between mb-4">
          <Logo size="sm" />
          <div className="flex items-center gap-1 relative">
            <ThemeToggle />
            <Button variant="icon" size="iconSm" onClick={() => setPageType("new-chat") }>
              <Plus size={18} strokeWidth={2.4} />
            </Button>
              <Button variant="icon" size="iconSm" onClick={() => router.push('/profile')} className="p-0 ml-1 ring-2 ring-transparent hover:ring-border">
                <Avatar type="xs" image={userInfo?.profile_image || '/default_avatar.png'} />
              </Button>
          </div>
        </div>
        {pageType === "default" && <h2 className="mb-3 px-0.5 text-[26px] font-extrabold leading-none tracking-[-0.04em]">Chats</h2>}

        {/* Search */}
        <div className="relative">
          <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        </div>
      </motion.div>

      {/* Contact list */}
      {pageType === "default" ? (
        <div className="flex-1 overflow-y-auto px-2 pb-2 min-h-0">
          <List searchQuery={searchQuery} />
        </div>
      ) : (
        <div className="flex-1 p-0 min-h-0">
          <ContactsList searchQuery={searchQuery} />
        </div>
      )}
    </div>
  );
}

export default ChatList;
