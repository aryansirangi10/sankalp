'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, CornerDownLeft, MapPin, LayoutGrid } from 'lucide-react';
import { SANKALP_31_CATEGORIES, Mode31Id, IndianLanguage } from '../../types/sankalp31';
import { ALL_INDIA_STATES } from '../../lib/indianStates';
import { formatCrCompact } from '../../lib/indianFormatters';
import { t } from '../../lib/translations';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  language: IndianLanguage;
  onSelectMode: (mode: Mode31Id) => void;
  onSelectState: (code: string) => void;
}

type Item =
  | { kind: 'mode'; id: Mode31Id; title: string; hint: string; search: string }
  | { kind: 'state'; id: string; title: string; hint: string; search: string };

/** ⌘K / Ctrl+K quick switcher across all 31 modes and 36 states/UTs. */
export function CommandPalette({ open, onClose, language, onSelectMode, onSelectState }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const items = useMemo<Item[]>(() => {
    const modes: Item[] = SANKALP_31_CATEGORIES.flatMap((c) =>
      c.modes.map((m) => {
        const title = t(m.labelKey, language);
        const cat = t(c.labelKey, language);
        return { kind: 'mode' as const, id: m.id, title, hint: cat, search: `${title} ${cat} ${t(m.labelKey, 'EN')} ${m.id}`.toLowerCase() };
      })
    );
    const states: Item[] = ALL_INDIA_STATES.map((s) => ({
      kind: 'state' as const,
      id: s.code,
      title: s.name,
      hint: `${formatCrCompact(s.revenueCr)} · ${s.topCity}`,
      search: `${s.name} ${s.nameHi} ${s.code} ${s.topCity}`.toLowerCase(),
    }));
    return [...modes, ...states];
  }, [language]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [...items.filter((i) => i.kind === 'mode').slice(0, 8), ...items.filter((i) => i.kind === 'state').slice(0, 6)];
    return items.filter((i) => i.search.includes(q)).slice(0, 14);
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const choose = (item: Item | undefined) => {
    if (!item) return;
    onClose();
    if (item.kind === 'mode') onSelectMode(item.id);
    else onSelectState(item.id);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(results.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  let lastKind: Item['kind'] | null = null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] bg-black/70 flex items-start justify-center px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            className="w-full max-w-xl rounded-2xl bg-[#0c1121] border border-white/12 shadow-[0_30px_80px_rgba(0,0,0,0.6)] overflow-hidden"
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 border-b border-white/10">
              <Search className="w-4 h-4 text-white/40" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Jump to a mode or state… (e.g. GST, Gujarat, UPI)"
                className="flex-1 bg-transparent py-4 text-[15px] text-white placeholder-white/30 focus:outline-none"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-results"
                aria-activedescendant={results[active] ? `palette-${results[active].kind}-${results[active].id}` : undefined}
              />
              <kbd className="text-[10px] font-mono text-white/40 border border-white/15 rounded px-1.5 py-0.5">ESC</kbd>
            </div>

            <ul ref={listRef} id="palette-results" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
              {results.length === 0 && <li className="px-3 py-8 text-center text-white/40 text-sm">No matches for “{query}”</li>}
              {results.map((item, i) => {
                const heading = item.kind !== lastKind ? (item.kind === 'mode' ? 'Modes' : 'States & UTs') : null;
                lastKind = item.kind;
                return (
                  <React.Fragment key={`${item.kind}-${item.id}`}>
                    {heading && <li className="px-3 pt-2 pb-1 text-label" role="presentation">{heading}</li>}
                    <li
                      id={`palette-${item.kind}-${item.id}`}
                      role="option"
                      aria-selected={i === active}
                      data-index={i}
                      onPointerMove={() => setActive(i)}
                      onClick={() => choose(item)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${i === active ? 'bg-[#FF6B35]/15 text-white' : 'text-white/75'}`}
                    >
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${item.kind === 'mode' ? 'bg-violet-500/15 text-violet-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                        {item.kind === 'mode' ? <LayoutGrid className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
                      </span>
                      <span className="flex-1 min-w-0 truncate text-[13.5px] font-semibold">{item.title}</span>
                      <span className="text-[11px] text-white/40 truncate">{item.hint}</span>
                      {i === active && <CornerDownLeft className="w-3.5 h-3.5 text-white/40" />}
                    </li>
                  </React.Fragment>
                );
              })}
            </ul>

            <footer className="flex flex-wrap gap-x-4 gap-y-1 px-4 py-2.5 border-t border-white/10 text-[10.5px] text-white/40 font-mono">
              <span>↑↓ navigate</span>
              <span>↵ open</span>
              <span>⌘K / Ctrl K toggle</span>
              <span>D — Dhyan mode in 3D</span>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
