"use client";

import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";
import { findTechnology, normalizeTechnologyName, officialTechnologyCount, searchTechnologies, technologyKey, type TechnologyCatalogEntry } from "@/data/technology-catalog";
import TechnologyIcon from "@/components/technology/TechnologyIcon";

type Choice = { label: string; catalog?: TechnologyCatalogEntry };

export default function TechnologyPicker({ value, onAdd, onRemove, disabled = false }: {
  value: readonly string[];
  onAdd: (name: string) => boolean;
  onRemove: (name: string) => void;
  disabled?: boolean;
}) {
  const generatedId = useId().replace(/:/g, "");
  const inputId = `technology-search-${generatedId}`;
  const listId = `technology-options-${generatedId}`;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const exactMatch = findTechnology(query);
  const matches = searchTechnologies(query);
  const orderedMatches = exactMatch
    ? [exactMatch, ...matches.filter((item) => item.label !== exactMatch.label)]
    : matches;
  const emptyQuery = !query.trim();
  const visibleMatches = emptyQuery ? orderedMatches.slice(0, 12) : orderedMatches;
  const choices: Choice[] = visibleMatches.map((catalog) => ({ label: catalog.label, catalog }));
  const customName = normalizeTechnologyName(query);
  const showCustom = !!customName && !exactMatch;
  if (showCustom) choices.push({ label: customName });
  const selectedKeys = new Set(value.map(technologyKey));

  useEffect(() => {
    if (!open || !choices.length) return;
    document.getElementById(`${listId}-${activeIndex}`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, listId, open, query]);

  function addChoice(choice: Choice | undefined) {
    if (!choice || selectedKeys.has(technologyKey(choice.label))) return;
    if (onAdd(choice.label)) {
      setQuery("");
      setOpen(false);
      setActiveIndex(0);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => choices.length ? (index + (event.key === "ArrowDown" ? 1 : -1) + choices.length) % choices.length : 0);
    } else if (event.key === "Enter" && open) {
      event.preventDefault();
      addChoice(choices[activeIndex]);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
    }
  }

  return <div className="min-w-0 space-y-3">
    <label htmlFor={inputId} className="text-sm text-muted">Add a technology</label>
    <div className="relative min-w-0" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <input
        id={inputId}
        role="combobox"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && choices.length ? `${listId}-${activeIndex}` : undefined}
        value={query}
        maxLength={60}
        disabled={disabled}
        onFocus={() => { setOpen(true); setActiveIndex(0); }}
        onChange={(event) => { setQuery(event.target.value); setActiveIndex(0); setOpen(true); }}
        onKeyDown={handleKeyDown}
        placeholder="Search technologies"
        className="mt-2 min-h-11 w-full rounded-md border border-border bg-surface px-3.5 text-base text-foreground placeholder:text-muted focus:border-focus"
      />
      {open && <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-md border border-border bg-surface">
        <div id={listId} role="listbox" aria-label="Technology suggestions" className="max-h-60 overflow-y-auto p-1">
          {choices.map((choice, index) => {
            const selected = selectedKeys.has(technologyKey(choice.label));
            return <div
              key={choice.catalog?.label ?? `custom-${technologyKey(choice.label)}`}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={selected}
              aria-disabled={selected}
              data-active={activeIndex === index}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => addChoice(choice)}
              className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm ${selected ? "cursor-not-allowed opacity-60" : "cursor-pointer"} ${activeIndex === index ? "bg-secondary" : "hover:bg-secondary"}`}
            >
              {choice.catalog
                ? <TechnologyIcon name={choice.catalog.label} size={26} />
                : <span aria-hidden="true" className="inline-grid size-[26px] shrink-0 place-items-center rounded-md border border-border bg-background font-semibold text-muted">{choice.label.charAt(0).toUpperCase()}</span>}
              <span className="min-w-0 flex-1 break-words">{choice.catalog ? choice.catalog.label : `Add custom technology “${choice.label}”`}</span>
              {choice.catalog?.iconId && <span className="text-xs text-muted">Skill Icon</span>}
              {choice.catalog && !choice.catalog.iconId && <span className="text-xs text-muted">No catalog icon</span>}
              {selected && <span className="text-xs text-muted">Selected</span>}
              {!selected && !choice.catalog && <Plus size={16} aria-hidden="true" className="shrink-0 text-muted" />}
            </div>;
          })}
        </div>
        {emptyQuery && <p className="border-t border-border px-3 py-2 text-xs text-muted">Popular choices shown. Search all {officialTechnologyCount} Skill Icons or enter a custom name.</p>}
        {showCustom && orderedMatches.length > 0 && <p className="border-t border-border px-3 py-2 text-xs text-muted">No exact catalog match. You can add this custom technology.</p>}
      </div>}
    </div>

    <ul aria-label="Selected technologies" className="flex flex-wrap gap-2">
      {value.map((name, index) => {
        const displayName = findTechnology(name)?.label ?? name;
        return <li key={`${name}-${index}`} className="inline-flex min-h-11 min-w-0 max-w-full items-center gap-1 rounded-md border border-border bg-secondary pl-2 pr-1 text-sm">
          <TechnologyIcon name={displayName} size={24} />
          <span className="min-w-0 break-words">{displayName}</span>
          <button type="button" aria-label={`Remove ${displayName}`} disabled={disabled} onClick={() => onRemove(name)} className="motion-control grid size-11 shrink-0 place-items-center rounded-md text-muted hover:bg-surface hover:text-foreground disabled:opacity-50">
            <X size={15} aria-hidden="true" />
          </button>
        </li>;
      })}
    </ul>
  </div>;
}
