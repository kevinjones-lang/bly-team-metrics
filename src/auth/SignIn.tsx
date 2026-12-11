import { useState, type FormEvent } from "react";
import { saveReturn } from "../agent";
import { supabase } from "../sb";
import { CHECK_FAILED, NOT_ON_LIST, SEND_FAILED, staffLinkGate } from "./staffLink";

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export default function SignIn(props: { redirectTo: string }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);

  const sendCode = async (e: FormEvent) => {
    e.preventDefault();
    const address = email.trim();
    if (!isEmail(address)) {
      setBad(true);
      setMsg("Enter the email on your staff record.");
      return;
    }
    setBusy(true);
    setBad(false);
    setMsg("");
    const allowed = await supabase.rpc("hub_email_can_request_link", { target_email: address });
    const gate = staffLinkGate(allowed.data, Boolean(allowed.error));
    switch (gate) {
      case "allow":
        break;
      case "deny":
        setBusy(false);
        setBad(true);
        setMsg(NOT_ON_LIST);
        return;
      case "error":
        setBusy(false);
        setBad(true);
        setMsg(CHECK_FAILED);
        return;
      default: {
        const _n: never = gate;
        setBusy(false);
        setBad(true);
        setMsg(CHECK_FAILED);
        return _n;
      }
    }
    saveReturn();
    const { error } = await supabase.auth.signInWithOtp({
      email: address,
      options: { emailRedirectTo: props.redirectTo, shouldCreateUser: false },
    });
    setBusy(false);
    if (error) {
      setBad(true);
      setMsg(SEND_FAILED);
      return;
    }
    setSent(true);
    setMsg("Check that inbox for a sign-in link and a 6-digit code. Enter the code if the link was already opened.");
  };

  const verify = async (e: FormEvent) => {
    e.preventDefault();
    const token = code.trim();
    if (!/^\d{6}$/.test(token)) {
      setBad(true);
      setMsg("Enter the 6-digit code from the email.");
      return;
    }
    setBusy(true);
    setBad(false);
    setMsg("");
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token, type: "email" });
    setBusy(false);
    if (error) {
      setBad(true);
      setMsg(error.message);
    }
  };

  return (
    <div className="gate-actions">
      <form onSubmit={sent ? verify : sendCode}>
        <label className="field">
          <span>Work email</span>
          <input type="email" autoComplete="email" value={email} onChange={(ev) => setEmail(ev.target.value)} required />
        </label>
        {sent ? (
          <label className="field">
            <span>Email code</span>
            <input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(ev) => setCode(ev.target.value)} placeholder="6-digit code" />
          </label>
        ) : null}
        <button className="primary" type="submit" disabled={busy}>{busy ? (sent ? "Checking…" : "Sending…") : sent ? "Enter code" : "Email me a sign-in link"}</button>
      </form>
      <p className="caption">Use the email on your staff record. We'll send a sign-in link and a 6-digit code.</p>
      {msg ? <p className={bad ? "rh-error" : "caption"} role={bad ? "alert" : undefined}>{msg}</p> : null}
    </div>
  );
}
