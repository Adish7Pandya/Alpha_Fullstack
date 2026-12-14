import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import Button from "../components/Button.jsx";
import Field from "../components/Field.jsx";
import PasswordField from "../components/PasswordField.jsx";
import PasswordRequirements, { getPasswordChecks } from "../components/PasswordRequirements.jsx";
import Logo from "../components/Logo.jsx";

const STORAGE_KEY = "snip:workspace-demo";

function PublicShell({ eyebrow, title, children }) {
  return <main className="public-page"><header><Logo /></header><section className="public-card"><span className="public-symbol">↗</span><p className="public-eyebrow">{eyebrow}</p><h1>{title}</h1>{children}</section><footer>Links made simple with Snip</footer></main>;
}

export function PublicPreviewPage() {
  const { code = "" } = useParams();
  let link;
  try {
    const data = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
    link = (data.links || []).find((item) => item.code === code);
  } catch {
    link = undefined;
  }

  if (!link) return <PublicErrorPage expired={false} />;
  if (link.status === "trash") return <PublicErrorPage expired />;
  let destination;
  try {
    destination = new URL(link.destination);
    if (!["http:", "https:"].includes(destination.protocol)) return <PublicErrorPage />;
  } catch {
    return <PublicErrorPage />;
  }

  return <PublicShell eyebrow="LINK PREVIEW" title={link.title}>
    <p className="public-copy">You’re about to visit an external website. Take a moment to check where this link goes.</p>
    <div className="public-destination"><span className="public-destination-icon">{destination.hostname[0].toUpperCase()}</span><div><strong>{destination.hostname}</strong><span>{link.destination}</span></div></div>
    <a className="snip-button snip-button-primary public-continue" href={link.destination} target="_blank" rel="noreferrer">Continue to destination <span>↗</span></a>
    <p className="public-fine-print">This link has received {new Intl.NumberFormat().format(link.clicks || 0)} clicks.</p>
  </PublicShell>;
}

export function PublicErrorPage({ expired = false }) {
  return <PublicShell eyebrow={expired ? "LINK EXPIRED" : "LINK NOT FOUND"} title={expired ? "This link is no longer available" : "We couldn’t find that link"}>
    <p className="public-copy">{expired ? "The owner removed this link or it has passed its retention period." : "The short link may be incorrect, or it may have been removed."}</p>
    <Link className="public-back-link" to="/login">Go to Snip</Link>
  </PublicShell>;
}

export function InviteAcceptPage() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const passwordValid = Object.values(getPasswordChecks(password)).every(Boolean);

  function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!token) {
      setError("This invitation link is invalid or has expired. Ask your workspace Admin to send a new invite.");
      return;
    }
    if (password !== confirm) {
      setError("The passwords do not match.");
      return;
    }
    setMessage("The invite acceptance endpoint is not connected yet. Your backend needs to validate this invite token and set the account password.");
  }

  return <main className="public-auth-page"><Logo className="public-auth-logo" /><section className="public-auth-card"><p className="public-eyebrow">WORKSPACE INVITATION</p><h1>Join your Snip workspace</h1><p className="public-copy">Set a password to accept your invitation and get started.</p>{!token && <Alert type="warning" className="public-alert">This invitation link is missing its token.</Alert>}<form className="public-invite-form" onSubmit={submit}><div><PasswordField id="invite-password" label="Create password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required maxLength={72} /><PasswordRequirements password={password} /></div><Field id="invite-confirm" label="Confirm password" type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} required maxLength={72} />{error && <Alert type="error">{error}</Alert>}{message && <Alert type="warning">{message}</Alert>}<Button type="submit" className="w-full" disabled={!token || !passwordValid || password !== confirm}>Accept invitation</Button></form><p className="public-auth-foot">Already have an account? <Link to="/login">Sign in</Link></p></section><p className="public-auth-caption">Simple links. More control.</p></main>;
}

export default PublicPreviewPage;
