"use client";
import { useCloud } from "./useCloud";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { editPortfolio } from "@/lib/portfolio";
import { editValue } from "@/lib/value";
import { editOperation } from "@/lib/operation";
import { editReliability } from "@/lib/reliability";
import { editPrototype } from "@/lib/prototype";
import { blank, type RecordState } from "@/lib/progress";
const key = "mettle.preview.1";
type Update = (fn: (prev: RecordState) => RecordState) => void;
const Context = createContext<{
  data: RecordState;
  update: Update;
  signedIn: boolean;
  status: string;
  flush: () => Promise<boolean>;
}>({
  data: blank,
  signedIn: false,
  status: "",
  flush: async () => true,
  update: () => {},
});
export const useProgress = () => useContext(Context);
function parse(raw: string | null): RecordState {
  if (!raw) return blank;
  const data = JSON.parse(raw);
  for (const k of ["saved", "done", "passed", "prepared"]) {
    if (
      !Array.isArray(data[k]) ||
      !data[k].every((i: unknown) => typeof i === "string")
    )
      throw Error();
  }
  for (const k of ["last", "attempts"]) {
    if (
      !data[k] ||
      typeof data[k] !== "object" ||
      Array.isArray(data[k]) ||
      !Object.values(data[k]).every(
        (i) => typeof i === (k === "last" ? "string" : "number"),
      )
    )
      throw Error();
  }
  if (typeof data.large !== "boolean") throw Error();
  data.collapsed = data.collapsed === true;
  if (
    data.entries &&
    (typeof data.entries !== "object" ||
      Array.isArray(data.entries) ||
      Object.values(data.entries).some((v) => typeof v !== "string"))
  )
    throw Error();
  return data;
}
export function ProgressProvider({
  children,
  user,
}: {
  children: ReactNode;
  user: { id: string; revision: number; state: RecordState } | null;
}) {
  const userId = user?.id;
  const local = user?.id === "preview";
  const { queue, status, flush } = useCloud(user?.id, user?.revision ?? 0);
  const [data, set] = useState(user?.state ?? blank);
  const ref = useRef(data);
  const [issue, warn] = useState(false);
  const sync = useCallback(() => {
    try {
      ref.current = parse(localStorage.getItem(key));
      set(ref.current);
    } catch {
      warn(true);
    }
  }, []);
  useEffect(() => {
    if (!local) return;
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [sync, local]);
  const update = useCallback<Update>(
    (fn) => {
      if (!userId) return;
      let current = ref.current;
      if (local)
        try {
          current = parse(localStorage.getItem(key));
        } catch {
          warn(true);
        }
      let next = fn(current);
      if (next !== blank)
        for (const key of current.passed) {
          const suffix = ":m4-5:package";
          if (key.endsWith(suffix) && !next.passed.includes(key))
            next = editPrototype(
              next,
              key.slice(0, -suffix.length),
              "path",
              {},
            );
        }
      if (next !== blank)
        for (const key of current.passed) {
          const suffix = ":m5-6:project";
          if (key.endsWith(suffix) && !next.passed.includes(key))
            next = editReliability(
              next,
              key.slice(0, -suffix.length),
              "cases",
              {
                locked: "",
                safe: "",
                mode: "",
              },
            );
        }
      if (next !== blank)
        for (const key of current.passed) {
          const suffix = ":m6-6:report";
          if (key.endsWith(suffix) && !next.passed.includes(key))
            next = editOperation(next, key.slice(0, -suffix.length), "access", {
              v6: "",
            });
        }
      if (next !== blank)
        for (const key of current.passed) {
          const suffix = ":m7-6:plan";
          if (key.endsWith(suffix) && !next.passed.includes(key))
            next = editValue(next, key.slice(0, -suffix.length), "training", {
              decision: "",
            });
        }
      if (next !== blank)
        for (const key of current.passed) {
          const suffix = ":m8-5:memo";
          if (key.endsWith(suffix) && !next.passed.includes(key))
            next = editPortfolio(
              next,
              key.slice(0, -suffix.length),
              "readiness",
              { ready0: "" },
            );
        }
      ref.current = next;
      set(next);
      if (!local) {
        queue(next);
        return;
      }
      try {
        if (next === blank) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(next));
        warn(false);
      } catch {
        warn(true);
      }
    },
    [userId, local, queue],
  );
  return (
    <Context.Provider value={{ data, update, signedIn: !!user, status, flush }}>
      {status.startsWith("Error") && (
        <div className="notice warn syncError" role="alert">
          {status.slice(6)}{" "}
          <button className="underline" onClick={() => void flush()}>
            Retry saving
          </button>{" "}
          ·{" "}
          <button className="underline" onClick={() => location.reload()}>
            Reload
          </button>
        </div>
      )}
      {issue && (
        <div className="notice warn" role="alert">
          Browser storage is unavailable or damaged. Changes may only last for
          this visit.
        </div>
      )}
      {children}
    </Context.Provider>
  );
}
