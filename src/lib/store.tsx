import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import type { Belt } from './belts';
import { todayKey } from './dates';

export type Log = {
  id: string;
  date: string; // YYYY-MM-DD
  kind: string;
  mins: number;
  techs: string[];
  rounds: number;
  subsFor: number;
  subsAgainst: number;
  good: string;
  improve: string;
  injury: string;
};

type Data = {
  logs: Log[];
  /** Newest first. The first entry is the current belt. */
  belts: Belt[];
  startDate: string;
};

type Store = Data & {
  loaded: boolean;
  saveLog: (log: Log) => void;
  deleteLog: (id: string) => void;
  /** A new color/stripe count adds a history entry; the same one only updates the date. */
  saveBelt: (belt: Belt) => void;
  deleteBelt: (index: number) => void;
  setStartDate: (date: string) => void;
};

const KEY = 'bjj-app/data/v1';

function initialData(): Data {
  const t = todayKey();
  return { logs: [], belts: [{ color: '화이트', stripes: 0, since: t, placeholder: true }], startDate: t };
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(initialData);
  const [loaded, setLoaded] = useState(false);
  const ready = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<Data>;
          setData((d) => ({
            logs: Array.isArray(parsed.logs) ? parsed.logs : d.logs,
            belts: Array.isArray(parsed.belts) && parsed.belts.length ? parsed.belts : d.belts,
            startDate: typeof parsed.startDate === 'string' ? parsed.startDate : d.startDate,
          }));
        }
      })
      .catch(() => {})
      .finally(() => {
        ready.current = true;
        setLoaded(true);
      });
  }, []);

  useEffect(() => {
    if (!ready.current) return;
    AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data]);

  const saveLog = useCallback((log: Log) => {
    setData((d) => {
      const exists = d.logs.some((l) => l.id === log.id);
      const logs = exists ? d.logs.map((l) => (l.id === log.id ? log : l)) : [log, ...d.logs];
      logs.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
      return { ...d, logs };
    });
  }, []);

  const deleteLog = useCallback((id: string) => {
    setData((d) => ({ ...d, logs: d.logs.filter((l) => l.id !== id) }));
  }, []);

  const saveBelt = useCallback((belt: Belt) => {
    setData((d) => {
      const clean: Belt = { color: belt.color, stripes: belt.stripes, since: belt.since };
      const real = d.belts.filter((b) => !b.placeholder);
      const [top, ...rest] = real;
      const same = top && top.color === clean.color && top.stripes === clean.stripes;
      const belts = same ? [clean, ...rest] : [clean, ...real];
      belts.sort((a, b) => (a.since < b.since ? 1 : a.since > b.since ? -1 : 0));
      // A belt older than the start date moves the start date back.
      const startDate = clean.since < d.startDate ? clean.since : d.startDate;
      return { ...d, belts, startDate };
    });
  }, []);

  const deleteBelt = useCallback((index: number) => {
    setData((d) => (d.belts.length <= 1 ? d : { ...d, belts: d.belts.filter((_, i) => i !== index) }));
  }, []);

  const setStartDate = useCallback((startDate: string) => {
    setData((d) => ({ ...d, startDate }));
  }, []);

  const value = useMemo(
    () => ({ ...data, loaded, saveLog, deleteLog, saveBelt, deleteBelt, setStartDate }),
    [data, loaded, saveLog, deleteLog, saveBelt, deleteBelt, setStartDate],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/** Sessions logged on or after `from` and before `to` (exclusive), by date key. */
export function countBetween(logs: Log[], from: string, to?: string): number {
  return logs.filter((l) => l.date >= from && (!to || l.date < to)).length;
}
