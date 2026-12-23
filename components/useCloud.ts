"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { RecordState } from "@/lib/progress";
let leaving = false;
export function announceChange() {
  leaving = true;
  if (typeof BroadcastChannel !== "undefined") {
    const channel = new BroadcastChannel("mettle-account");
    channel.postMessage("changed");
    channel.close();
  }
}
export function useCloud(id: string | undefined, initial: number) {
  const [status, set] = useState(id === "preview" ? "Local preview" : "Saved");
  const revision = useRef(initial),
    pending = useRef<RecordState | null>(null),
    inflight = useRef<Promise<boolean> | null>(null),
    timer = useRef<number | undefined>(undefined);
  const flush = useCallback((): Promise<boolean> => {
    if (inflight.current) return inflight.current;
    if (!pending.current) return Promise.resolve(true);
    const drain = async () => {
      while (pending.current) {
        const data = pending.current;
        try {
          const r = await fetch("/api/account", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "save",
              id,
              revision: revision.current,
              data,
            }),
            signal: AbortSignal.timeout(12000),
          });
          if (!r.ok) {
            set(
              "Error " +
                (r.status === 409
                  ? "Another tab changed your work. Copy unsaved edits before reloading."
                  : r.status === 401
                    ? "Sign in again in a new tab, then retry saving."
                    : "Changes haven’t been saved. Keep this page open and retry."),
            );
            return false;
          }
          revision.current++;
          if (pending.current === data) pending.current = null;
        } catch {
          set(
            "Error Changes haven’t been saved. Check your connection and retry.",
          );
          return false;
        }
      }
      set("Saved");
      return true;
    };
    inflight.current = drain().finally(() => {
      inflight.current = null;
    });
    return inflight.current;
  }, [id]);
  const queue = useCallback(
    (data: RecordState) => {
      pending.current = data;
      set("Saving…");
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => void flush(), 400);
    },
    [flush],
  );
  useEffect(() => {
    if (!id || id === "preview") return;
    const guard = (e: BeforeUnloadEvent) => {
      if (!leaving && pending.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    const hide = () => {
      if (document.hidden) void flush();
    };
    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("mettle-account")
        : null;
    if (channel)
      channel.onmessage = () => {
        if (!leaving) location.reload();
      };
    window.addEventListener("beforeunload", guard);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("beforeunload", guard);
      document.removeEventListener("visibilitychange", hide);
      channel?.close();
    };
  }, [id, flush]);
  return { queue, status, flush };
}
