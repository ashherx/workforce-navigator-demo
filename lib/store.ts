"use client";
import { useCallback, useEffect, useState } from "react";
import { seedDirectory } from "./data";
import type { Provider } from "./types";

// Staff edits stay in this browser, so one reviewer cannot change another's demo.
const KEY = "navigator-demo-v1";

export type Change = { at: string; who: string; what: string };
type State = { directory: Provider[]; log: Change[] };

const fresh = (): State => ({ directory: seedDirectory(), log: [] });

function load(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (Array.isArray(saved?.directory) && Array.isArray(saved?.log)) return saved;
  } catch { /* storage is blocked or damaged: start from the sample data */ }
  return fresh();
}

export function useDirectory() {
  const [state, setState] = useState<State | null>(null);
  useEffect(() => setState(load()), []);

  const write = useCallback((next: State) => {
    setState(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* keep it in memory */ }
  }, []);

  return {
    ready: state !== null,
    directory: state?.directory ?? [],
    log: state?.log ?? [],
    save(provider: Provider, who: string, what: string) {
      if (!state) return;
      write({
        directory: state.directory.map((p) => (p.id === provider.id ? provider : p)),
        log: [{ at: new Date().toISOString(), who, what }, ...state.log].slice(0, 50),
      });
    },
    reset: () => write(fresh()),
  };
}
