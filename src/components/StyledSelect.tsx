import { useEffect, useRef, useState, type CSSProperties } from "react";

export type StyledSelectOption = { value: string; label: string; disabled?: boolean };

export default function StyledSelect({ value, options, onChange, className = "", style, disabled = false, "aria-label": ariaLabel }: {
  value: string;
  options: StyledSelectOption[];
  onChange: (value: string) => void;
  className?: string;
  style?: CSSProperties;
  disabled?: boolean;
  "aria-label"?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.value === value) || options[0];

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div ref={rootRef} className="relative w-full">
      <button type="button" disabled={disabled} aria-label={ariaLabel} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((current) => !current)} className={`flex min-h-[42px] w-full items-center justify-between gap-3 rounded-xl border bg-white px-3 py-2.5 text-left text-sm text-gray-800 shadow-sm transition ${disabled ? "cursor-not-allowed bg-gray-50 text-gray-400" : "hover:border-[#00A86B]"} ${className}`} style={{ ...style, borderColor: open ? "#00A86B" : style?.borderColor || "var(--border)" }}>
        <span className="min-w-0 truncate">{selected?.label || "Tanlang"}</span>
        <span aria-hidden="true" className={`shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}>⌄</span>
      </button>
      {open && !disabled && (
        <div role="listbox" aria-label={ariaLabel} className="absolute inset-x-0 top-full z-40 mt-1 max-h-64 overflow-y-auto rounded-xl border bg-white p-1 shadow-xl" style={{ borderColor: "var(--border)" }}>
          {options.map((option) => (
            <button key={option.value} type="button" role="option" aria-selected={option.value === value} disabled={option.disabled} onClick={() => { if (option.disabled) return; onChange(option.value); setOpen(false); }} className={`block w-full truncate rounded-lg px-3 py-2.5 text-left text-sm ${option.disabled ? "cursor-not-allowed text-gray-300" : option.value === value ? "bg-[#E8F8F1] font-semibold text-[#008F5A]" : "text-gray-700 hover:bg-gray-50"}`}>
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
