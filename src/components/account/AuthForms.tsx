"use client";

import React, { useState } from "react";
import { AlertCircle, Sparkles } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn } from "@/lib/format";
import { Field, inputCls, primaryBtn } from "./ui";

/**
 * Sign in / create account. DEMO: accounts are kept in this browser only.
 * `onDone` runs after a successful sign-in or registration.
 */
export function AuthForms({
  initialMode = "signin",
  onDone,
  compact = false,
}: {
  initialMode?: "signin" | "register";
  onDone?: () => void;
  compact?: boolean;
}) {
  const { login, register, loginDemo } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = "Please enter a valid email address.";
    if (mode === "register") {
      if (form.name.trim().length < 2) errs.name = "Please enter your full name.";
      if (form.phone.replace(/\D/g, "").length < 10) errs.phone = "Please enter a 10-digit mobile number.";
      if (form.password.length < 8) errs.password = "Use at least 8 characters.";
      if (form.confirm !== form.password) errs.confirm = "Passwords don't match.";
    } else if (!form.password) {
      errs.password = "Please enter your password.";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;
    setBusy(true);
    try {
      if (mode === "register") {
        await register({ name: form.name, email: form.email, phone: form.phone, password: form.password });
      } else {
        await login(form.email, form.password);
      }
      onDone?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 border border-[#F6F0E8]/15" role="tablist" aria-label="Sign in or create account">
        {(["signin", "register"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setError("");
              setFieldErrors({});
            }}
            className={cn(
              "py-3 text-[0.62rem] uppercase tracking-[0.24em] transition-colors cursor-pointer",
              mode === m ? "bg-[#C6A36A] text-[#100D0D] font-medium" : "text-[#BFB5A7] hover:text-[#F6F0E8]"
            )}
          >
            {m === "signin" ? "Sign In" : "Create Account"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} noValidate className="space-y-4">
        {mode === "register" && (
          <Field label="Full Name" htmlFor="auth-name" error={fieldErrors.name}>
            <input id="auth-name" autoComplete="name" value={form.name} onChange={set("name")} className={inputCls} />
          </Field>
        )}
        <Field label="Email" htmlFor="auth-email" error={fieldErrors.email}>
          <input id="auth-email" type="email" autoComplete="email" value={form.email} onChange={set("email")} className={inputCls} />
        </Field>
        {mode === "register" && (
          <Field label="Mobile Number" htmlFor="auth-phone" error={fieldErrors.phone}>
            <input id="auth-phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} placeholder="+91" className={inputCls} />
          </Field>
        )}
        <div className={cn("grid gap-4", mode === "register" && !compact && "sm:grid-cols-2")}>
          <Field label="Password" htmlFor="auth-password" error={fieldErrors.password}>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              value={form.password}
              onChange={set("password")}
              className={inputCls}
            />
          </Field>
          {mode === "register" && (
            <Field label="Confirm Password" htmlFor="auth-confirm" error={fieldErrors.confirm}>
              <input id="auth-confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} className={inputCls} />
            </Field>
          )}
        </div>

        {error && (
          <p role="alert" className="flex items-start gap-2 border border-red-400/40 bg-red-950/30 p-3 text-xs text-red-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className={cn(primaryBtn, "w-full")}>
          {busy ? "Please wait..." : mode === "register" ? "Create Account" : "Sign In"}
        </button>
      </form>

      <div className="flex items-center gap-4 text-[0.6rem] uppercase tracking-[0.22em] text-[#BFB5A7]/70">
        <span className="h-px flex-1 bg-[#F6F0E8]/10" />
        or
        <span className="h-px flex-1 bg-[#F6F0E8]/10" />
      </div>

      <button
        type="button"
        onClick={() => {
          loginDemo();
          onDone?.();
        }}
        className="flex w-full items-center justify-center gap-2 border border-[#C6A36A]/50 py-3.5 text-[0.65rem] uppercase tracking-[0.22em] text-[#C6A36A] hover:bg-[#C6A36A]/10 transition-colors cursor-pointer"
      >
        <Sparkles className="h-3.5 w-3.5" />
        Continue with Demo Account
      </button>

      <p className="text-[0.68rem] leading-relaxed text-[#BFB5A7]/80">
        Demo sign-in: accounts are kept only in this browser until AmazeCloset&apos;s secure
        login is connected. Email and mobile verification will be added then.
      </p>
    </div>
  );
}
