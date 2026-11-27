import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import {
  BRAZILIAN_UFS,
  BrazilianUf,
  filterBrazilianUfs,
  findBrazilianUfByCode,
  resolveBrazilianUfCode,
} from '../../utils/uf';

interface UfComboboxProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const UfCombobox: React.FC<UfComboboxProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder = 'SP',
}) => {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [hasTypedSinceOpen, setHasTypedSinceOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  const isExactSelectedUf = Boolean(findBrazilianUfByCode(value));

  const suggestions = useMemo<BrazilianUf[]>(() => {
    // When opening on an already-selected 2-letter UF before typing, show all 27 UFs so switching is effortless
    if (!hasTypedSinceOpen && isExactSelectedUf) {
      return [...BRAZILIAN_UFS];
    }
    return filterBrazilianUfs(value);
  }, [value, hasTypedSinceOpen, isExactSelectedUf]);

  // Keep highlighted option scrolled into view when navigating with keyboard
  useEffect(() => {
    if (!isOpen || highlightedIndex < 0 || !listRef.current) return;
    const activeEl = listRef.current.children[highlightedIndex] as HTMLElement | undefined;
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIndex, isOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideMouseDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setHasTypedSinceOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideMouseDown);
    return () => document.removeEventListener('mousedown', handleOutsideMouseDown);
  }, [isOpen]);

  const openDropdown = (preferSelectedHighlight: boolean) => {
    setIsOpen(true);
    if (preferSelectedHighlight && isExactSelectedUf) {
      const selectedIdx = BRAZILIAN_UFS.findIndex(
        (uf) => uf.code === value.trim().toUpperCase()
      );
      setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : 0);
    } else {
      setHighlightedIndex(suggestions.length > 0 ? 0 : -1);
    }
  };

  const selectUf = (uf: BrazilianUf) => {
    onChange(uf.code);
    setIsOpen(false);
    setHasTypedSinceOpen(false);
    setHighlightedIndex(-1);
  };

  const handleInputFocus = () => {
    setHasTypedSinceOpen(false);
    openDropdown(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = e.target.value;
    onChange(nextValue);
    setHasTypedSinceOpen(true);
    const nextMatches = filterBrazilianUfs(nextValue);
    setIsOpen(true);
    setHighlightedIndex(nextMatches.length > 0 ? 0 : -1);
  };

  const handleInputBlur = () => {
    setIsOpen(false);
    setHasTypedSinceOpen(false);
    const resolved = resolveBrazilianUfCode(value);
    if (resolved !== value) {
      onChange(resolved);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        openDropdown(true);
        return;
      }
      if (suggestions.length === 0) return;
      setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(suggestions.length > 0 ? suggestions.length - 1 : -1);
        return;
      }
      if (suggestions.length === 0) return;
      setHighlightedIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
      return;
    }

    if (e.key === 'Enter' && isOpen) {
      const target =
        highlightedIndex >= 0 && highlightedIndex < suggestions.length
          ? suggestions[highlightedIndex]
          : suggestions.length === 1
          ? suggestions[0]
          : undefined;
      if (target) {
        e.preventDefault();
        selectUf(target);
      }
      return;
    }

    if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      setIsOpen(false);
      setHasTypedSinceOpen(false);
      return;
    }

    if (e.key === 'Tab') {
      setIsOpen(false);
      setHasTypedSinceOpen(false);
    }
  };

  const handleToggleButtonMouseDown = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (isOpen) {
      setIsOpen(false);
      setHasTypedSinceOpen(false);
    } else {
      inputRef.current?.focus();
      setHasTypedSinceOpen(false);
      openDropdown(true);
    }
  };

  const normalizedSelectedCode = value.trim().toUpperCase();
  const activeDescendantId =
    isOpen && highlightedIndex >= 0 && highlightedIndex < suggestions.length
      ? `${listboxId}-opt-${suggestions[highlightedIndex].code}`
      : undefined;

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={id} className="block text-xs font-semibold text-gray-700 mb-1">
        {label}
      </label>

      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={activeDescendantId}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="characters"
          spellCheck={false}
          data-lpignore="true"
          value={value}
          onFocus={handleInputFocus}
          onClick={() => {
            if (!isOpen) {
              setHasTypedSinceOpen(false);
              openDropdown(true);
            }
          }}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pl-3 pr-7 py-3 rounded-xl border-2 border-gray-200 text-sm uppercase focus:border-[#175246] focus:outline-none text-center bg-white transition-colors"
        />

        <button
          type="button"
          tabIndex={-1}
          aria-label={`Abrir lista de ${label}`}
          onMouseDown={handleToggleButtonMouseDown}
          className="absolute inset-y-0 right-1.5 flex items-center justify-center px-1 text-gray-400 hover:text-[#175246] cursor-pointer"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-150 ${
              isOpen ? 'rotate-180 text-[#175246]' : ''
            }`}
          />
        </button>
      </div>

      {isOpen && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label={`Sugestões de ${label}`}
          className="coram-dropdown-enter absolute right-0 mt-1.5 z-30 w-60 max-w-[calc(100vw-3rem)] rounded-2xl border border-gray-200 bg-white shadow-xl py-1.5 max-h-56 overflow-y-auto"
        >
          {suggestions.length === 0 ? (
            <li className="px-3.5 py-2.5 text-xs text-gray-500 text-center">
              Nenhuma UF encontrada
            </li>
          ) : (
            suggestions.map((uf, index) => {
              const isHighlighted = index === highlightedIndex;
              const isSelected = uf.code === normalizedSelectedCode;
              return (
                <li
                  key={uf.code}
                  id={`${listboxId}-opt-${uf.code}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectUf(uf);
                  }}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2 text-xs cursor-pointer transition-colors ${
                    isHighlighted
                      ? 'bg-[#EAF3F0] text-[#175246]'
                      : isSelected
                      ? 'bg-[#F8FAF9] text-[#112A24]'
                      : 'text-gray-700 hover:bg-[#EAF3F0]/60'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex w-7 shrink-0 items-center justify-center rounded-md bg-[#EAF3F0] px-1 py-0.5 text-[11px] font-black text-[#175246]">
                      {uf.code}
                    </span>
                    <span className="truncate font-semibold">{uf.name}</span>
                  </div>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#175246]" />}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
};
