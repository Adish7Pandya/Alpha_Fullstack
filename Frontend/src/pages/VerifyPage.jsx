import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { requestOtp, verifyOtp } from "../api.js";
import Alert from "../components/Alert.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import Button from "../components/Button.jsx";
import OtpInput from "../components/OtpInput.jsx";

function VerifyPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const email = params.get("email") || "";
  const isSignup = params.get("mode") === "signup";
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [seconds, setSeconds] = useState(60);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (seconds <= 0) return undefined;
    const timer = window.setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  async function submit(event, submittedCode = code) {
    event?.preventDefault();
    const digits = submittedCode.replace(/\D/g, "");
    if (digits.length !== 6 || loading) return;
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await verifyOtp({ email, code: digits });
      navigate("/home", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    setError("");
    setMessage("");
    setResending(true);
    try {
      await requestOtp(email);
      setSeconds(60);
      setCode("");
      setMessage("If the email exists, a new sign-in code was sent.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Check your email
      </h1>
      <p className="mt-2 text-sm leading-6 text-slate-500">
        Enter the 6-digit code we sent to{" "}
        <span className="font-medium text-slate-700">{email || "your email"}</span>.
      </p>
      {!email && (
        <Alert type="warning" className="mt-5">
          No email address was provided. Go back and request a code first.
        </Alert>
      )}
      <form className="mt-6 space-y-5" onSubmit={submit}>
        <OtpInput
          value={code}
          onChange={setCode}
          onComplete={(completeCode) => {
            setCode(completeCode);
            submit(undefined, completeCode);
          }}
          disabled={loading || !email}
        />
        {error && <Alert type="error">{error}</Alert>}
        {message && <Alert type="success">{message}</Alert>}
        <Button type="submit" className="w-full" loading={loading} disabled={!email}>
          Verify and sign in
        </Button>
      </form>
      <div className="mt-5 flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={resend}
          disabled={!email || seconds > 0 || resending}
          className="font-semibold text-indigo-700 hover:text-indigo-900 disabled:cursor-not-allowed disabled:text-slate-400"
        >
          {resending ? "Sending..." : seconds > 0 ? `Resend code in ${seconds}s` : "Resend code"}
        </button>
        <Link className="font-medium text-slate-600 hover:text-indigo-700" to="/login">
          Back to sign in
        </Link>
      </div>
      {isSignup && (
        <p className="mt-4 text-xs leading-5 text-slate-500">
          Verifying your email also signs you in to the workspace.
        </p>
      )}
    </AuthLayout>
  );
}

export default VerifyPage;
