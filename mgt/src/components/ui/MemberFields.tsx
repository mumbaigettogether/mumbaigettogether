"use client";

import { useId, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { areasFor, cities } from "@/constant/location.constant";
import { interests, occupations } from "@/constant/interests.constant";
import InputField, { fieldStyle } from "./InputField";

function Suggest({ name, label, options, value, change, disabled, required }: {
  name: string; label: string; options: string[]; value: string; change: (text: string) => void;
  disabled?: boolean; required: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(-1);
  const q = value.trim().toLowerCase();
  const matches = options.filter(item => item.toLowerCase().includes(q));
  const expanded = open && matches.length > 0;

  function select(text: string) {
    change(text);
    setOpen(false);
    setIndex(-1);
  }

  return <div className="relative min-w-0">
    <label className="grid gap-2 text-sm text-foreground-secondary">{label}
      <input role="combobox" name={name} className={fieldStyle} value={value} disabled={disabled}
        placeholder={"Your " + name} maxLength={60} autoComplete="off" required={required}
        aria-expanded={expanded} aria-controls={id} aria-autocomplete="list"
        aria-activedescendant={expanded && index >= 0 ? id + index : undefined}
        onFocus={() => setOpen(true)} onClick={() => setOpen(true)}
        onBlur={() => select(matches.find(item => item.toLowerCase() === q) ?? value.trim())}
        onChange={e => { setIndex(-1); setOpen(true); change(e.target.value); }}
        onKeyDown={e => {
          if (e.key === "Escape") setOpen(false);
          if (!matches.length) return;
          if (e.key === "Enter" && expanded && index >= 0) {
            e.preventDefault();
            select(matches[index]);
          }
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
            const next = Math.max(0, Math.min(matches.length - 1, index + (e.key === "ArrowDown" ? 1 : -1)));
            setIndex(next);
            document.getElementById(id + next)?.scrollIntoView({ block: "nearest" });
          }
        }}/>
    </label>
    <ul role="listbox" id={id} hidden={!expanded} aria-label={label}
      className="absolute z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-border bg-card-raised p-1 text-sm shadow-xl">
      {matches.map((item, i) => <li key={item} id={id+i} role="option" aria-selected={index === i}
        onMouseDown={e => e.preventDefault()} onClick={() => select(item)}
        className="cursor-pointer rounded-lg p-2 break-words hover:bg-card-hover aria-selected:bg-primary/15 aria-selected:text-primary-300">{item}</li>)}
    </ul>
  </div>;
}

export function LocationFields({ initial, required = true }: { initial?: { city: string; area: string }; required?: boolean }) {
  const [city, setCity] = useState(initial?.city ?? "");
  const [area, setArea] = useState(initial?.area ?? "");
  return <div>
    <div className="grid grid-cols-2 gap-3">
      <Suggest name="city" label="City" options={cities} value={city} required={required || !!area}
        change={next => {
          if (next.trim().toLowerCase() !== city.trim().toLowerCase()) setArea("");
          setCity(next);
        }}/>
      <Suggest name="area" label="Area" options={areasFor(city)} value={area} change={setArea}
        disabled={!city.trim()} required={required || !!city.trim()}/>
    </div>
    <p className="mt-2 text-xs leading-5 text-foreground-muted">Enter your neighbourhood if it’s missing. Leave out your street and house number.</p>
  </div>;
}

type Extras = { instagramUrl: string; occupation: string; interests: string[] };

export function ExtraFields({ initial, readOnly }: { initial?: Extras; readOnly?: boolean }) {
  const [tags, setTags] = useState(initial?.interests ?? []);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const options = interests.filter(tag => tag.toLowerCase().includes(query.trim().toLowerCase()));
  const remove = (tag: string) => setTags(current => current.filter(item => item !== tag));
  return <>
    <InputField label="Instagram profile URL" name="instagramUrl" type="url" defaultValue={initial?.instagramUrl}
      placeholder="https://www.instagram.com/username/" maxLength={250}/>
    <label className="grid gap-2 text-sm text-foreground-secondary">Study or work
      <select className={fieldStyle} name="occupation" defaultValue={initial?.occupation ?? ""}>
        <option value="">Prefer not to say</option>
        {occupations.map(value => <option key={value}>{value}</option>)}
      </select>
    </label>
    <div className="min-w-0 space-y-2 text-sm text-foreground-secondary">
      <p>Interests</p>
      <div className="flex flex-wrap gap-1.5">
        {tags.map(tag => <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-3 py-1.5 text-xs text-primary-300">
          <input type="hidden" name="interests" value={tag}/>{tag}
          {!readOnly && <button type="button" aria-label={"Remove " + tag} onClick={() => remove(tag)}><X size={14}/></button>}
        </span>)}
        {readOnly && !tags.length && <span className="text-foreground-muted">Not provided</span>}
      </div>
      {!readOnly && <>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={fieldStyle + " flex items-center justify-between"}>
          Choose interests <ChevronDown size={16}/>
        </button>
        {open && <div className="rounded-2xl border border-border bg-card-inset p-2">
          <input className="w-full rounded-xl bg-card-raised px-3 py-2" aria-label="Filter interests" placeholder="Find an interest"
            value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => {
              if (e.key === "Enter") e.preventDefault();
              if (e.key === "Escape") setOpen(false);
            }}/>
          <div className="mt-1 max-h-44 overflow-y-auto">
            {options.map(tag => <button type="button" key={tag} aria-pressed={tags.includes(tag)}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 hover:bg-card-raised aria-pressed:text-primary-300"
              onClick={() => tags.includes(tag) ? remove(tag) : setTags([...tags, tag])}>
              {tag}{tags.includes(tag) && <Check size={16}/>}
            </button>)}
            {!options.length && <p className="p-3 text-foreground-muted">No matching interests.</p>}
          </div>
        </div>}
      </>}
    </div>
  </>;
}

export function readExtras(form: FormData): Extras {
  return {
    instagramUrl: String(form.get("instagramUrl") ?? "").trim(),
    occupation: String(form.get("occupation") ?? ""),
    interests: form.getAll("interests").map(String),
  };
}

export function MarketingPreference({ checked = false }: { checked?: boolean }) {
  return <label className="flex cursor-pointer items-start gap-3 text-sm leading-5 text-foreground-secondary">
    <input type="checkbox" name="marketingEmails" defaultChecked={checked} className="mt-0.5 size-4 shrink-0 accent-primary"/>
    <span>Email me event invitations and special offers, including after signup and bookings.
      <span className="mt-1 block text-xs text-foreground-muted">Optional. Change this anytime in Profile.</span>
    </span>
  </label>;
}
