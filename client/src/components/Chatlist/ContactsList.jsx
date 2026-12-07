import { reducerCases } from "@/context/constants";
import { useStateProvider } from "@/context/StateContext";
import apiClient from "@/utils/api";
import React, { useEffect, useState, useMemo } from "react";
import { BiArrowBack } from "react-icons/bi";
import ChatLIstItem from "./ChatLIstItem";
import { motion } from "framer-motion";
import Loader from "@/components/ui/loader";

function ContactsList({ searchQuery = "" }) {
  const [contacts, setContacts] = useState({});
  const [loading, setLoading] = useState(false);
  const [{}, dispatch] = useStateProvider();

  useEffect(() => {
    const getContacts = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get("/auth/get-contacts");
        setContacts(res.data?.usersGroupedByInitialLetter || {});
      } catch (error) {
        console.error("Error fetching contacts: ", error);
      } finally {
        setLoading(false);
      }
    };
    getContacts();
  }, []);

  const flatContacts = useMemo(() => Object.values(contacts).flat(), [contacts]);
  const filtered = useMemo(() => {
    if (!searchQuery) return null;
    const q = searchQuery.toLowerCase();
    return flatContacts.filter((user) => {
      const name = (user?.name || "").toLowerCase();
      const email = (user?.email || "").toLowerCase();
      return name.includes(q) || email.includes(q);
    });
  }, [flatContacts, searchQuery]);

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="flex items-end px-4 pb-2">
        <div className="flex items-center gap-3 text-foreground">
          <BiArrowBack
            className="press box-content cursor-pointer text-xl p-2 -ml-2 rounded-full text-ink-soft hover:bg-muted hover:text-foreground"
            onClick={() =>
              dispatch({ type: reducerCases.SET_ALL_CONTACTS_PAGE })
            }
          />
          <span className="text-[22px] font-extrabold tracking-[-0.03em]">New Chat</span>
        </div>
      </div>
      <div
        className="flex-1 overflow-y-auto min-h-0"
        style={{ maxHeight: 'calc(100vh - 96px)', WebkitOverflowScrolling: 'touch' }}
      >
        {loading ? (
          <div className="p-6 flex items-center justify-center">
            <Loader message="Loading contacts..." />
          </div>
        ) : searchQuery ? (
          <div className="px-2">
            <div className="px-3 pt-3 pb-1.5 text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">Results</div>
            {filtered && filtered.length ? (
              filtered.map((user, idx) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.03, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ChatLIstItem
                    data={user}
                    isContactPage={true}
                  />
                </motion.div>
              ))
            ) : (
              <div className="p-8 flex flex-col items-center justify-center gap-3 animate-rise">
                <div className="text-sm font-semibold text-muted-foreground">No contacts match "{searchQuery}"</div>
              </div>
            )}
          </div>
        ) : (
          Object.entries(contacts).map(([initialLetter, userList], index) => (
            <div key={index} className="px-2">
              <div className="px-3 pt-3 pb-1.5 text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
                {initialLetter}
              </div>
              {userList.map((user, idx) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.03, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ChatLIstItem
                    data={user}
                    isContactPage={true}
                  />
                </motion.div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ContactsList;
