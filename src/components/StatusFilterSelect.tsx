import { useEffect, useRef, useState } from 'react';

export type StatusFilter = 'all' | 'alive' | 'dead' | 'unknown';

const OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'alive', label: 'Alive' },
  { value: 'dead', label: 'Dead' },
  { value: 'unknown', label: 'Unknown' },
];

interface Props {
  id: string;
  value: StatusFilter;
  onChange: (value: StatusFilter) => void;
}

export function StatusFilterSelect({ id, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const currentLabel = OPTIONS.find((o) => o.value === value)?.label ?? value;

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="sfs-wrap" ref={wrapRef}>
      <button
        type="button"
        id={id}
        className={`sfs-trigger${open ? ' sfs-trigger--open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span>{currentLabel}</span>
        <span
          className={`sfs-chevron${open ? ' sfs-chevron--up' : ''}`}
          aria-hidden
        />
      </button>
      {open && (
        <ul className="sfs-list" role="listbox" aria-labelledby={id}>
          {OPTIONS.map((opt) => (
            <li
              key={opt.value}
              role="option"
              aria-selected={opt.value === value}
              className={`sfs-option${opt.value === value ? ' sfs-option--selected' : ''}`}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
            >
              {opt.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
