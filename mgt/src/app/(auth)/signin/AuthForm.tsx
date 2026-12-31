"use client";

import { useState, useEffect, useCallback } from "react";
import { policyVersion } from "@/lib/policies";
import PolicyConsent from "./PolicyConsent";
import { prepareGoogleSignIn } from "./consent";
import { ExtraFields, LocationFields, MarketingPreference, readExtras } from "@/components/ui/MemberFields";
import { saveProfile, type Profile } from "@/lib/profile";
import { signIn } from "next-auth/react";
import type { GoogleAccount } from "@/auth";
import Logo from "@/components/ui/Logo";
import InputField, { fieldStyle } from "@/components/ui/InputField";
import OtpFields from "@/components/ui/OtpFields";
import AuthButton from "@/components/ui/AuthButton";
import GoogleButton from "@/components/ui/GoogleButton";
import DatePicker from "@/components/ui/DatePicker";

type Screen = "account" | "verify" | "profile" | "extras";

const initial = { firstName: "", lastName: "", email: "", password: "", phone: "", dob: "", gender: "" };

async function requestCode(email: string, admin: boolean, acceptedVersion: string, names?: { firstName: string; lastName: string }) {
  const response = await fetch("/api/otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, policyVersion: acceptedVersion, mode: admin ? "admin" : names ? "signup" : "login", ...names }),
  });
  if (!response.ok) throw new Error((await response.json()).message);
}

export default function AuthForm({ initialGoogle, failed, admin = false, needsConsent = false }: { needsConsent?: boolean; admin?: boolean; initialGoogle?: GoogleAccount; failed: boolean }) {
  const [error, setError] = useState(needsConsent ? "To create an account, agree to the policies and select Sign up with Google." : "");
  const [accepted, setAccepted] = useState(false);
  const [otpConsent, setOtpConsent] = useState(false);
  const acceptedVersion = accepted ? policyVersion : "";
  const [remember, setRemember] = useState(false);
  const [emailOnly, setEmailOnly] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [missing, setMissing] = useState(false);
  const [screen, setScreen] = useState<Screen>(initialGoogle ? initialGoogle.isEmailVerified ? "profile" : "verify" : "account");
  const [googleError, setGoogleError] = useState(failed);
  const [signup, setSignup] = useState(!admin);
  const [locked, setLocked] = useState(0);
  const [initialized, setInitialized] = useState(false);
  const refreshAttempts = useCallback(async () => {
    const response = await fetch("/api/login-state?portal=" + (admin ? "admin" : "member"), { cache: "no-store" });
    if (!response.ok) throw new Error("Could not check login attempts. Please refresh.");
    const state = await response.json();
    setInitialized(true);
    setLocked(state.seconds);
    if (state.seconds) {
      setSignup(false);
      setEmailOnly(true);
    }
    return state;
  }, [admin]);

  useEffect(() => {
    const refresh = () => { refreshAttempts().catch(reason => setError(reason.message)); };
    const timer = setTimeout(refresh, locked ? locked * 1000 : 0);
    window.addEventListener("focus", refresh);
    return () => { clearTimeout(timer); window.removeEventListener("focus", refresh); };
  }, [locked, refreshAttempts]);
  const [data, setData] = useState(initial);
  const [google, setGoogle] = useState<GoogleAccount | null>(initialGoogle ?? null);
  const [code, setCode] = useState("");
  const [resent, setResent] = useState(false);
  const [busy, setBusy] = useState("");
  const account = screen === "account";
  const verifying = screen === "verify";
  const [saved, setSaved] = useState<Profile | null>(null);
  const step = account ? 1 : verifying ? 2 : screen === "profile" ? 3 : 4;

  function update(key: keyof typeof initial, value: string) {
    setData(previous => ({ ...previous, [key]: value }));
  }

  function bind(key: keyof typeof initial) {
    return {
      value: data[key],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => update(key, event.target.value),
    };
  }

  async function startGoogle() {
    setError("");
    setGoogleError(false);
    setBusy("google");
    void new Audio("/sound/navigate-sound.mp3").play().catch(() => {});
    try {
      if (!admin) await prepareGoogleSignIn(signup ? acceptedVersion : "");
      await signIn(admin ? "admin-google" : "google", { redirectTo: admin ? "/admin/dashboard" : "/signin?onboarding=google" }, { prompt: "select_account" });
    } catch {
      setBusy("");
      setGoogleError(true);
    }
  }

  const address = google?.email ?? data.email;
  const register = signup && !google;
  const validNames = [data.firstName, data.lastName].every(name => name.trim().length >= 2);
  const ready = account
    ? initialized && (!signup || (validNames && accepted)) && data.email.includes("@") && (emailOnly || !!data.password.trim())
    : verifying ? code.length === 4 && (!otpConsent || accepted) : screen === "extras" || (!missing || validNames) && /^\d{10}$/.test(data.phone) && !!data.dob && !!data.gender;

  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(value => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (!initialGoogle || initialGoogle.isEmailVerified) return;
    const timer = setTimeout(() => {
      requestCode(initialGoogle.email, false, "").then(() => setCooldown(60))
        .catch(reason => setError(reason.message));
    }, 0);
    return () => clearTimeout(timer);
  }, [initialGoogle]);

  function back() {
    setError("");
    if (screen === "extras") { setScreen("profile"); return; }
    setSaved(null);
    setGoogle(null);
    setCode("");
    setResent(false);
    setOtpConsent(false);
    setScreen("account");
    if (initialGoogle) window.history.replaceState(null, "", "/signin");
  }

  function navigate() {
    void new Audio("/sound/navigate-sound.mp3").play().catch(() => {});
  }

  async function sendCode(resend = false) {
    setBusy(resend ? "resend" : "submit");
    setError("");
    try {
      await requestCode(address, admin, acceptedVersion, register ? { firstName: data.firstName, lastName: data.lastName } : undefined);
      setCooldown(60);
      setCode("");
      setResent(resend);
      setScreen("verify");
      navigate();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not send code.");
    } finally {
      setBusy("");
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || busy) return;
    setError("");
    if (account && (signup || emailOnly)) return sendCode();
    setBusy("submit");
    try {
      const { firstName, lastName, password, phone, dob, gender } = data;
      if (screen === "profile") {
        const form = new FormData(event.currentTarget);
        const profile = await saveProfile(address, {
          ...(saved ? {} : { phone }), dob, gender, ...(missing ? { firstName, lastName } : {}),
          marketingEmails: form.has("marketingEmails"),
          city: String(form.get("city") ?? ""), area: String(form.get("area") ?? ""),
        });
        setSaved(profile);
        setScreen("extras");
        setBusy("");
        navigate();
        return;
      } else if (screen === "extras") {
        await saveProfile(address, readExtras(new FormData(event.currentTarget)));
      } else {
        const result = await signIn(admin ? "admin-login" : "credentials", {
          redirect: false, email: address, acceptedVersion, remember: String(remember),
          ...(account ? { mode: "login", password } : register
            ? { mode: "signup", otp: code, firstName, lastName, password }
            : { mode: "otp", otp: code }),
        });
        if (!admin && verifying && result?.code === "consent") {
          setOtpConsent(true);
          setBusy("");
          setError("Accept the policies to create your account, then confirm your code.");
          return;
        }
        if (account && result?.error) {
          const state = await refreshAttempts();
          if (state.seconds) { setBusy(""); return; }
          if (!admin && result.code === "missing") return sendCode();
          if (state.tries) throw new Error("Invalid credentials. Password attempts remaining: " + (3 - state.tries));
        }
        if (!result || result.error) {
          if (verifying) setCode("");
          throw new Error(verifying ? "Incorrect or expired code. Try again or request a new code."
            : "Could not log in. Check your password or use email OTP.");
        }
        if (admin) {
          navigate();
          window.location.replace("/admin/dashboard");
          return;
        }
        const response = await fetch("/api/profile", { cache: "no-store" });
        if (!response.ok) throw new Error("Unable to load your account. Please log in again.");
        const { profile } = await response.json();
        if (!profile.phone) {
          setMissing(profile.firstName === "Member" && !profile.lastName);
          setScreen("profile");
          setBusy("");
          navigate();
          return;
        }
      }
      navigate();
      window.location.replace("/");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Please try again.");
      setBusy("");
    }
  }

  const primary = (
    <AuthButton type="submit" disabled={!ready} loading={busy === "submit"}>
      {account ? signup ? "Sign Up" : emailOnly ? "Send OTP" : "Log In" : verifying ? "Confirm" : screen === "profile" ? "Continue" : "Finish"}
    </AuthButton>
  );

  return (
    <form onSubmit={submit} className="relative w-full max-w-[450px] rounded-[32px]  px-5 py-8 shadow-2xl sm:px-9">
      <fieldset disabled={!!busy} className="flex min-w-0 flex-col gap-5">
        {!account && !(saved && screen === "profile") && (
          <button type="button" aria-label="Go back" onClick={back}
            className="absolute top-7 left-4 grid size-9 place-items-center rounded-full bg-card-raised transition hover:text-primary active:scale-95">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 5-7 7 7 7" /></svg>
          </button>
        )}
        <header className="text-center" aria-live="polite">
          {account && <div className="mb-3 flex justify-center"><Logo /></div>}
          <h1 className="text-2xl font-bold tracking-tight">
            {account ? admin ? "Admin sign in" : signup ? "Get Started Now" : "Welcome Back"
              : verifying ? "Verification" : screen === "profile" ? "Your profile" : "More about you"}
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            {account ? admin ? "Mumbai Get Together \u00b7 Staff access" : signup ? "Create an account or log in to Mumbai Get Together." : "Log in to your Mumbai Get Together account."
              : screen === "profile" ? "Tell us a little about yourself." : screen === "extras" ? "Optional. You can change these in your profile." : null}
          </p>
        </header>
        {error && <p role="alert" className="text-center text-sm text-error-400">{error}</p>}

        {account && <>
          {!!locked && <p role="status" className="text-sm text-primary-300">Three failed attempts. Use email OTP for the next {Math.ceil(locked / 60)} minutes on this browser.</p>}
          {!admin && !locked && <div className="grid grid-cols-2 rounded-full bg-card-raised p-1">
            {[true, false].map(mode => (
              <button type="button" key={String(mode)} aria-pressed={signup === mode}
                onClick={() => { if (signup !== mode) { setError(""); setEmailOnly(false); setSignup(mode); setAccepted(false); update("password", ""); } }}
                className={"h-10 cursor-pointer rounded-full text-sm font-semibold transition active:scale-95 " +
                  (signup === mode ? "bg-primary text-background" : "text-foreground-secondary hover:text-white")}>
                {mode ? "Sign Up" : "Log In"}
              </button>
            ))}
          </div>}
          <div className="grid gap-4">
            {signup && <div className="grid grid-cols-2 gap-3">
              <InputField label="First name" placeholder="Raj" autoComplete="given-name" required minLength={2} maxLength={20} {...bind("firstName")} />
              <InputField label="Last name" placeholder="Shah" autoComplete="family-name" required minLength={2} maxLength={20} {...bind("lastName")} />
            </div>}
            <InputField label="Email" type="email" placeholder="you@example.com" autoComplete="email" required {...bind("email")} />
            {!emailOnly && <InputField key={String(signup)} label={signup ? "Set password" : "Password"} type="password"
              placeholder={signup ? "Create a password" : "Enter your password"}
              autoComplete={signup ? "new-password" : "current-password"} required {...bind("password")} />}
            {!signup && <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" className="size-4 accent-primary" checked={remember}
                  onChange={event => setRemember(event.target.checked)} />
                Remember me
              </label>
              {!locked && <button type="button" className="text-primary transition active:scale-95"
                onClick={() => { setEmailOnly(!emailOnly); setError(""); update("password", ""); }}>
                {emailOnly ? "Use password" : "Sign in with email OTP"}
              </button>}
            </div>}
          </div>
          {signup && <PolicyConsent checked={accepted} onChange={setAccepted}/>}
          <div className="mt-1 grid gap-3">
            {!signup && primary}
            {!locked && <GoogleButton disabled={!initialized || (signup && !accepted)} loading={busy === "google"} onClick={startGoogle}>
              {signup ? "Sign up with Google" : "Sign in with Google"}
            </GoogleButton>}
            {googleError && <p role="alert" className="text-center text-sm text-error-400">Sign-in is temporarily unavailable. Please try again.</p>}
            {signup && primary}
          </div>
        </>}

        {verifying && <>
          <div className="mx-auto my-3 grid size-20 place-items-center rounded-full bg-primary text-background ring-10 ring-primary/15">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/></svg>
          </div>
          <div className="text-center">
            <h2 className="text-lg font-semibold">Verification code</h2>
            <p className="mt-2 text-sm text-foreground-muted">Enter the four-character code sent to <strong className="break-all text-foreground">{google?.email ?? data.email}</strong>.</p>
          </div>
          <OtpFields value={code} onChange={setCode} />
          {otpConsent && <PolicyConsent checked={accepted} onChange={setAccepted}/>}
          {primary}
          <p className="text-center text-sm text-foreground-muted" aria-live="polite">
            {resent ? "New code sent." : "Didn’t receive the code?"}{" "}
            <button type="button" className="inline-block font-semibold text-primary active:scale-95"
              disabled={cooldown > 0} onClick={() => sendCode(true)}>{cooldown ? "Resend in " + cooldown + "s" : busy === "resend" ? "Resending..." : "Resend"}</button>
          </p>
        </>}

        {screen === "profile" && <>
          {google && <div className="flex items-center gap-3 rounded-2xl bg-card-raised p-3">
            {google.picture && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={google.picture} alt="" referrerPolicy="no-referrer" className="size-11 rounded-full" />
            )}
            <div className="min-w-0 break-words text-sm">
              <strong>{google.firstName} {google.lastName}</strong>
              <p className="text-foreground-muted">{google.email}</p>
            </div>
          </div>}
          {missing && <div className="grid grid-cols-2 gap-3">
            <InputField label="First name" required minLength={2} maxLength={20} {...bind("firstName")} />
            <InputField label="Last name" required minLength={2} maxLength={20} {...bind("lastName")} />
          </div>}
          <InputField label="Phone number" placeholder="10-digit phone number" type="tel" inputMode="numeric"
            autoComplete="tel-national" disabled={!!saved} required pattern="[0-9]{10}" maxLength={10} {...bind("phone")} />
          <DatePicker value={data.dob} onChange={value => update("dob", value)} />
          <label className="grid gap-2 text-sm text-foreground-secondary">Gender
            <select className={fieldStyle} required {...bind("gender")}>
              <option value="" disabled>Select gender</option>
              {["Male", "Female", "Other"].map(option => <option key={option}>{option}</option>)}
            </select>
          </label>
          <LocationFields initial={saved ?? undefined}/>
          <MarketingPreference checked={saved?.marketingEmails}/>
          {primary}
        </>}

        {saved && <fieldset disabled={screen !== "extras"} className={screen === "extras" ? "grid min-w-0 gap-5" : "hidden"}>
          <ExtraFields initial={saved}/>
          {primary}
          <button type="button" className="w-fit text-sm text-foreground-muted hover:text-primary" onClick={() => {
            navigate();
            window.location.replace("/");
          }}>Skip for now</button>
        </fieldset>}

        {!admin && (signup || !account) &&
          <div role="progressbar" aria-label="Sign up" aria-valuemin={1} aria-valuemax={4} aria-valuenow={step} className="mx-auto mt-2 flex gap-2">
            {[1, 2, 3, 4].map(n => <span key={n} className={"h-1 w-10 rounded-full " + (n <= step ? "bg-primary" : "bg-border")} />)}
          </div>}
      </fieldset>
    </form>
  );
}
