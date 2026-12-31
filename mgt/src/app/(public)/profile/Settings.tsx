"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { ChevronLeft, ChevronRight, CircleHelp, Languages, LogOut, Pencil, ShieldCheck, X } from "lucide-react";
import { ExtraFields, LocationFields, MarketingPreference, readExtras } from "@/components/ui/MemberFields";
import Avatar from "@/components/ui/Avatar";
import InputField, { fieldStyle } from "@/components/ui/InputField";
import AuthButton from "@/components/ui/AuthButton";
import { saveProfile, type Profile } from "@/lib/profile";

const row = "flex w-full cursor-pointer items-center gap-3 px-5 py-5 text-left text-sm font-medium transition hover:bg-white/5";
const panel = "overflow-hidden rounded-3xl border border-white/10 bg-card/95 shadow-xl";
const icon = "grid size-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20 active:scale-95";

export default function Settings({ initial, showAccount = false }: { initial: Profile; showAccount?: boolean }) {
  const router = useRouter();
  const [profile, setProfile] = useState(initial);
  const [account, setAccount] = useState(showAccount);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [section, setSection] = useState("");
  const name = [profile.firstName, profile.lastName].join(" ").trim();

  async function update(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      const updated = await saveProfile(profile.email, {
        ...Object.fromEntries(form), marketingEmails: form.has("marketingEmails"), city: String(form.get("city") ?? ""), area: String(form.get("area") ?? ""), ...readExtras(form),
      });
      setProfile(updated);
      router.refresh();
      setEditing(false);
      setMessage("Profile updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update profile.");
    } finally {
      setBusy(false);
    }
  }

  function toggle(key: string) {
    setSection(section === key ? "" : key);
  }

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-[40px_1fr_40px] items-center">
        {account ? (
          <button className={icon} disabled={busy} aria-label="Back to settings" onClick={() => {
            setAccount(false); setEditing(false); setMessage("");
          }}><ChevronLeft /></button>
        ) : <Link href="/" aria-label="Home" className={icon}><ChevronLeft /></Link>}
        <h1 className="text-center text-xl font-semibold">{account ? "Profile" : "Settings"}</h1>
        {account && profile.phone && (
          <button disabled={busy} className={icon} aria-label={editing ? "Cancel editing" : "Edit profile"}
            onClick={() => { setEditing(!editing); setMessage(""); }}>
            {editing ? <X size={19} /> : <Pencil size={18} />}
          </button>
        )}
      </div>
      {!account ? <>
        <button className={panel + " " + row} onClick={() => setAccount(true)}>
          <Avatar picture={profile.picture} size={54} />
          <span className="min-w-0 flex-1">
            <strong className="block truncate text-base">{name}</strong>
            <span className="block truncate text-foreground-muted">{profile.email}</span>
          </span>
          <ChevronRight size={20} />
        </button>
        <div className={panel + " divide-y divide-white/5"}>
          <button className={row} aria-expanded={section === "language"} onClick={() => toggle("language")}>
            <Languages size={19} />Language<span className="ml-auto text-foreground-muted">English</span><ChevronRight size={18} />
          </button>
          {section === "language" && <p className="p-5 text-sm text-foreground-muted">English is currently the only available language.</p>}
          <Link href="/legal/privacy-policy" className={row}><ShieldCheck size={19}/>Privacy Policy<ChevronRight className="ml-auto" size={18}/></Link>
          <Link href="/contact" className={row}><CircleHelp size={19} />Help &amp; Support<ChevronRight className="ml-auto" size={18} /></Link>
          <button className={row + " text-error-400"} disabled={busy} onClick={async () => {
            setBusy(true);
            try { await signOut({ redirectTo: "/" }); }
            catch { setBusy(false); setMessage("Could not log out. Please try again."); }
          }}><LogOut size={19} />{busy ? "Logging out…" : "Log Out"}<ChevronRight className="ml-auto" size={18} /></button>
        </div>
      </> : <>
        <div className="flex flex-col items-center gap-2">
          <Avatar picture={profile.picture} size={96} />
          <h2 className="mt-2 text-xl font-bold">{name}</h2>
          <p className="text-sm text-foreground-secondary">{profile.method === "Google" ? "Google" : "Email and password"}</p>
        </div>
        {!profile.phone && <Link href={profile.method === "Google" ? "/signin?onboarding=google" : "/signin"}
          className="block text-center text-primary">Finish setting up your account</Link>}
        <form className={panel + " p-5 sm:p-7"} onSubmit={update}>
          <fieldset key={String(editing)} disabled={!editing || busy} className="grid min-w-0 gap-4">
            <div className="grid grid-cols-2 gap-3">
              <InputField label="First name" name="firstName" defaultValue={profile.firstName} required maxLength={20} />
              <InputField label="Last name" name="lastName" defaultValue={profile.lastName} maxLength={20} />
            </div>
            <InputField label="Email" value={profile.email} disabled />
            <InputField label="Phone number" value={profile.phone} disabled />
            <InputField label="Date of birth" type="date" name="dob" defaultValue={profile.dob} required />
            <label className="grid gap-2 text-sm text-foreground-secondary">Gender
              <select className={fieldStyle} name="gender" defaultValue={profile.gender} required>
                <option value="" disabled>Select gender</option>
                {["Male", "Female", "Other"].map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
            <LocationFields initial={profile} required={!!profile.city}/>
            <ExtraFields initial={profile} readOnly={!editing}/>
            <InputField label="Bio" name="bio" defaultValue={profile.bio} minLength={3} maxLength={256} />
            <MarketingPreference checked={profile.marketingEmails}/>
            {editing && <AuthButton loading={busy}>Update</AuthButton>}
          </fieldset>
        </form>
      </>}
      <p role="status" className="text-center text-sm text-primary-300">{message}</p>
    </section>
  );
}
