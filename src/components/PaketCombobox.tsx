import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

export interface ComboboxOption {
  value: string;
  label: string;
  meta?: string;
}

interface PaketComboboxProps {
  value: string;
  onChange: (value: string) => void;
  options: ComboboxOption[];
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
}

export function PaketCombobox({
  value,
  onChange,
  options,
  placeholder = "Cari dan pilih paket pelatihan...",
  disabled = false,
  loading = false,
}: PaketComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = useMemo(
    () => options.find((o) => o.value === value) ?? null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.meta && o.meta.toLowerCase().includes(q))
    );
  }, [options, query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const inputValue = open ? query : (selectedOption?.label ?? "");

  return (
    <div className="combobox" ref={containerRef}>
      <div className={`combobox-control ${open ? "is-open" : ""}`}>
        <Search size={16} className="combobox-search-icon" aria-hidden="true" />
        <input
          type="text"
          className="combobox-input"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-label="Pilih Paket Pelatihan"
          disabled={disabled || loading}
          placeholder={loading ? "Memuat daftar paket pelatihan..." : placeholder}
          value={inputValue}
          onFocus={() => {
            setOpen(true);
            setQuery("");
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
        />
        <div className="combobox-actions">
          {value && !disabled && (
            <button
              type="button"
              className="combobox-icon-btn"
              aria-label="Hapus pilihan paket"
              onClick={() => {
                onChange("");
                setQuery("");
                setOpen(true);
              }}
            >
              <X size={15} />
            </button>
          )}
          <button
            type="button"
            className="combobox-icon-btn"
            aria-label="Buka daftar paket"
            disabled={disabled || loading}
            onClick={() => setOpen((prev) => !prev)}
          >
            <ChevronDown size={16} />
          </button>
        </div>
      </div>

      {open && !disabled && (
        <ul className="combobox-menu" role="listbox">
          {filteredOptions.length === 0 ? (
            <li className="combobox-empty">
              Paket pelatihan tidak ditemukan.
            </li>
          ) : (
            filteredOptions.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    className={`combobox-option ${isSelected ? "is-selected" : ""}`}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                      setQuery("");
                    }}
                  >
                    <div className="combobox-option-text">
                      <span className="combobox-option-label">{opt.label}</span>
                      {opt.meta && (
                        <span className="combobox-option-meta">{opt.meta}</span>
                      )}
                    </div>
                    {isSelected && <Check size={16} className="combobox-check" />}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
