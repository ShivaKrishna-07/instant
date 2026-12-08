"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import Main from "@/components/Main";
import { reducerCases } from "@/context/constants";
import { useStateProvider } from "@/context/StateContext";
import apiClient from "@/utils/api";

export default function ChatPage() {
  const [{ userInfo }, dispatch] = useStateProvider();
  const { status } = useSession();
  const router = useRouter();
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [router, status]);

  useEffect(() => {
    if (status !== "authenticated" || userInfo?.id) return undefined;

    let active = true;
    apiClient.get("/auth/get-user")
      .then((response) => {
        if (!active) return;
        if (!response?.data?.user?.id) {
          throw new Error("The authenticated account has no Instant profile.");
        }
        dispatch({ type: reducerCases.SET_USER_INFO, userInfo: response.data.user });
      })
      .catch((error) => {
        if (!active) return;
        console.error("Could not load the signed-in Instant user.", error);
        setLoadError(true);
      });

    return () => {
      active = false;
    };
  }, [attempt, dispatch, status, userInfo?.id]);

  if (status === "unauthenticated") {
    return (
      <main className="canvas grid min-h-svh place-items-center" aria-label="Redirecting to sign in">
        <span className="text-sm font-bold text-muted-foreground">Taking you to sign in…</span>
      </main>
    );
  }

  if (status === "authenticated" && userInfo?.id) return <Main />;

  if (loadError && status === "authenticated") {
    return (
      <main className="canvas grid min-h-svh place-items-center px-6">
        <div className="max-w-md rounded-[28px] border border-border bg-card p-8 text-center shadow-lift-soft">
          <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
            <MessageCircle size={21} />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold tracking-[-0.04em]">Your chats aren’t ready.</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Check your connection and try again.</p>
          <button
            type="button"
            onClick={() => {
              setLoadError(false);
              setAttempt((value) => value + 1);
            }}
            className="press mt-6 rounded-full bg-primary px-5 py-3 text-sm font-extrabold text-primary-foreground shadow-ink"
          >
            Try again
          </button>
          <Link href="/" className="mt-4 flex items-center justify-center gap-2 text-sm font-bold text-muted-foreground no-underline hover:text-foreground">
            <ArrowLeft size={14} /> Back to Instant
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="canvas grid min-h-svh place-items-center" aria-label="Loading chats">
      <div className="flex items-center gap-3 rounded-full border border-border/60 bg-card/75 px-5 py-3 shadow-card">
        <span className="size-2 animate-pulse rounded-full bg-brand motion-reduce:animate-none" />
        <span className="text-sm font-bold text-muted-foreground">Opening your chats…</span>
      </div>
    </main>
  );
}
