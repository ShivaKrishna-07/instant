"use client"
import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Camera, Upload, Image, X, User, Edit3, Check } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { useStateProvider } from "@/context/StateContext";
import { reducerCases } from "@/context/constants";

export default function ProfilePage() {
  const router = useRouter();
  const [{ userInfo }, dispatch] = useStateProvider();

  const [isEditing, setIsEditing] = useState(false);
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const fileRef = useRef(null);

  const [edited, setEdited] = useState({
    name: userInfo?.name || "",
    about: userInfo?.about || "",
    email: userInfo?.email || "",
    phone: userInfo?.phone || "",
    location: userInfo?.location || "",
    avatar: userInfo?.profile_image || null,
  });

  const handleAvatarOption = (opt) => {
    setShowAvatarMenu(false);
    if (opt === "upload") fileRef.current?.click();
    else if (opt === "remove") setEdited((s) => ({ ...s, avatar: null }));
  };

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setEdited((s) => ({ ...s, avatar: reader.result }));
    reader.readAsDataURL(f);
  };

  const startEdit = () => {
    setEdited({
      name: userInfo?.name || "",
      about: userInfo?.about || "",
      email: userInfo?.email || "",
      phone: userInfo?.phone || "",
      location: userInfo?.location || "",
      avatar: userInfo?.profile_image || null,
    });
    setIsEditing(true);
  };

  const save = () => {
    dispatch({ type: reducerCases.SET_USER_INFO, userInfo: { ...userInfo, ...edited, profile_image: edited.avatar } });
    setIsEditing(false);
  };

  const cancel = () => {
    setEdited({
      name: userInfo?.name || "",
      about: userInfo?.about || "",
      email: userInfo?.email || "",
      phone: userInfo?.phone || "",
      location: userInfo?.location || "",
      avatar: userInfo?.profile_image || null,
    });
    setIsEditing(false);
  };

  return (
    <div className="canvas min-h-screen">
      <motion.header initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass sticky top-0 z-40 border-b border-border/70">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push('/chat')} className="press w-9 h-9 flex items-center justify-center rounded-full text-ink-soft hover:bg-muted hover:text-foreground cursor-pointer">
              <ArrowLeft size={18} strokeWidth={2.4} />
            </button>
            <h1 className="text-xl font-extrabold tracking-[-0.03em]">Profile</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            {!isEditing ? (
              <button onClick={startEdit} className="press h-9 px-4 rounded-full bg-card text-sm font-semibold shadow-card hover:bg-muted flex items-center gap-2 cursor-pointer">
                <Edit3 size={15} strokeWidth={2.4} />
                Edit
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button onClick={cancel} className="press h-9 px-4 rounded-full bg-card text-sm font-semibold shadow-card hover:bg-muted cursor-pointer">Cancel</button>
                <button onClick={save} className="press h-9 px-4 rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-ink hover:bg-primary/90 cursor-pointer">  Save</button>
              </div>
            )}
          </div>
        </div>
      </motion.header>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-card rounded-sheet overflow-hidden shadow-lift-soft animate-rise">
          <div className="h-28 relative bg-[radial-gradient(70%_120%_at_15%_0%,var(--color-brand-soft)_0%,transparent_70%),radial-gradient(60%_120%_at_100%_100%,color-mix(in_srgb,var(--color-tick)_14%,transparent)_0%,transparent_70%)]">
            <div className="absolute inset-0 bg-[radial-gradient(color-mix(in_srgb,var(--color-foreground)_7%,transparent)_1.2px,transparent_1.6px)] bg-[length:22px_22px]" />
          </div>

          <div className="px-6 pb-6 -mt-14">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="relative">
                <button
                  onClick={() => isEditing && setShowAvatarMenu((s) => !s)}
                  disabled={!isEditing}
                  className={`w-28 h-28 rounded-full bg-muted ring-4 ring-card flex items-center justify-center overflow-hidden shadow-lift-soft transition-shadow duration-200 ${isEditing ? 'cursor-pointer hover:shadow-lift' : ''}`}
                >
                  {edited.avatar ? (
                    <img src={edited.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User size={32} className="text-muted-foreground" />
                  )}
                </button>

                <AnimatePresence>
                  {showAvatarMenu && (
                    <motion.div initial={{ opacity: 0, y: 6, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.96 }} className="absolute top-full left-0 mt-2 bg-popover p-1.5 rounded-2xl shadow-lift-soft overflow-hidden w-48 z-50">
                      <button onClick={() => handleAvatarOption('upload')} className="w-full px-3 py-2.5 flex items-center gap-3 rounded-xl text-sm font-semibold hover:bg-muted text-left cursor-pointer"><Upload size={16} strokeWidth={2.2} className="text-muted-foreground" /> Upload</button>
                      <button onClick={() => handleAvatarOption('remove')} className="w-full px-3 py-2.5 flex items-center gap-3 rounded-xl text-sm font-semibold text-destructive hover:bg-destructive/10 text-left cursor-pointer"><X size={16} strokeWidth={2.2} /> Remove</button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex-1 space-y-1">
                {!isEditing ? (
                  <h2 className="text-2xl font-extrabold tracking-[-0.035em]">{userInfo?.name || 'Unnamed'}</h2>
                ) : (
                  <input value={edited.name} onChange={(e) => setEdited((s) => ({ ...s, name: e.target.value }))} className="text-2xl font-extrabold tracking-[-0.035em] h-auto py-1 px-3 -mx-3 rounded-xl bg-muted w-full outline-none focus:bg-card focus:ring-4 focus:ring-brand/10 transition-[background-color,box-shadow]" />
                )}
                <p className="text-sm font-semibold text-success flex items-center gap-1.5"> <span className="w-[7px] h-[7px] rounded-full bg-success animate-pulse" /> Online</p>
                <p className="text-xs font-medium text-muted-foreground mt-1">Joined: {userInfo?.joinedDate || userInfo?.created_at ? new Date(userInfo?.joinedDate || userInfo?.created_at).toLocaleDateString() : 'Unknown'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-6">
          <div className="bg-card rounded-sheet p-6 shadow-lift-soft animate-rise [animation-delay:60ms]">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-[0.08em] mb-3">About</h3>
            {!isEditing ? (
              <p className="text-foreground font-medium leading-relaxed">{userInfo?.about || 'No bio yet'}</p>
            ) : (
              <textarea value={edited.about} onChange={(e) => setEdited((s) => ({ ...s, about: e.target.value }))} className="w-full min-h-[100px] bg-muted px-4 py-3 rounded-xl font-medium outline-none border border-transparent focus:bg-card focus:border-brand/40 focus:ring-4 focus:ring-brand/10 transition-[background-color,box-shadow,border-color]" />
            )}
          </div>

          <div className="bg-card rounded-sheet p-6 shadow-lift-soft animate-rise [animation-delay:120ms]">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-[0.08em] mb-4">Details</h3>
            <div className="space-y-4">
              <Row label="Email" value={isEditing ? edited.email : userInfo?.email} editing={isEditing} onChange={(v) => setEdited((s) => ({ ...s, email: v }))} />
              <Row label="Phone" value={isEditing ? edited.phone : userInfo?.phone} editing={isEditing} onChange={(v) => setEdited((s) => ({ ...s, phone: v }))} />
              <Row label="Location" value={isEditing ? edited.location : userInfo?.location} editing={isEditing} onChange={(v) => setEdited((s) => ({ ...s, location: v }))} />
            </div>
          </div>
        </div>
      </div>
      
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-card rounded-sheet p-6 shadow-lift-soft ring-1 ring-destructive/15">
          <h3 className="text-xs font-bold text-destructive uppercase tracking-[0.08em] mb-4">Danger Zone</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={async () => {
                if (!confirm('Are you sure you want to delete your account? This action cannot be undone.')) return;
                try {
                  await fetch('/api/delete-account', { method: 'POST' });
                } catch (err) {
                  console.warn('Delete account failed or endpoint missing', err);
                } finally {
                  localStorage.removeItem('token');
                  localStorage.clear();
                  await signOut({ redirect: false });
                  router.replace('/login');
                }
              }}
              className="press h-10 px-5 rounded-full text-sm font-semibold text-destructive bg-destructive/10 hover:bg-destructive hover:text-white cursor-pointer"
            >
              Delete Account
            </button>

            <button
              onClick={async () => {
                try {
                  localStorage.removeItem('token');
                  localStorage.clear();
                  await signOut({ redirect: false });
                } catch (err) {
                  console.error(err);
                } finally {
                  router.replace('/login');
                }
              }}
              className="press h-10 px-5 rounded-full text-sm font-semibold bg-muted hover:bg-accent cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
    </div>
  );
}

function Row({ label, value, editing, onChange }) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-11 h-11 rounded-[14px] bg-muted flex items-center justify-center shrink-0">
        <span className="text-ink-soft text-sm font-bold">{label.charAt(0)}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-muted-foreground">{label}</p>
        {editing ? (
          <input value={value || ''} onChange={(e) => onChange(e.target.value)} className="h-9 text-sm font-medium mt-1 w-full bg-muted rounded-xl px-3 outline-none border border-transparent focus:bg-card focus:border-brand/40 focus:ring-4 focus:ring-brand/10 transition-[background-color,box-shadow,border-color]" />
        ) : (
          <p className="text-[15px] font-semibold text-foreground truncate">{value}</p>
        )}
      </div>
    </div>
  );
}
