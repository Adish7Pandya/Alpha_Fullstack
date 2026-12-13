import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login, requestMagicLink, requestOtp } from "../api.js";
import Alert from "../components/Alert.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import Button from "../components/Button.jsx";
import Field from "../components/Field.jsx";
import PasswordLoginOption from "../components/PasswordLoginOption.jsx";

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState(location.state?.message || "");

  async function sendCode(event) {
    event.preventDefault();
    setLoading("code");
    setError("");
    setMessage("");
    try {
      await requestOtp(email);
      navigate(`/verify?email=${encodeURIComponent(email)}&mode=login`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading("");
    }
  }

  async function signInWithPassword(event, password) {
    event.preventDefault();
    setLoading("password");
    setError("");
    setMessage("");
    try {
      await login({ email, password });
      navigate("/home", { replace: true });
    } catch (requestError) {
      setError(
        requestError.status === 401
          ? "Email or password is incorrect."
          : requestError.status === 403
            ? "Please verify your email first. You can request a sign-in code below."
            : requestError.message,
      );
    } finally {
      setLoading("");
    }
  }

  async function sendMagicLink() {
    setLoading("magic");
    setError("");
    setMessage("");
    try {
      await requestMagicLink(email);
      setMessage("If the email exists, a sign-in link was sent.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading("");
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Sign in to Snip
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Use your work email to continue to your workspace.
      </p>
      <form className="mt-6 space-y-4" onSubmit={sendCode}>
        <Field
          id="email"
          label="Work email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        {error && <Alert type="error">{error}</Alert>}
        {message && <Alert type="success">{message}</Alert>}
        <Button
          type="submit"
          className="w-full"
          loading={loading === "code"}
          loadingText="Sending code..."
          disabled={Boolean(loading)}
        >
          Email me a sign-in code
        </Button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        OR
        <span className="h-px flex-1 bg-slate-200" />
      </div>
      <PasswordLoginOption
        email={email}
        loading={loading === "password"}
        busy={Boolean(loading)}
        onSignIn={signInWithPassword}
        onReveal={showPassword ? undefined : () => setShowPassword(true)}
      />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
        <button
          type="button"
          onClick={sendMagicLink}
          disabled={!email || Boolean(loading)}
          className="font-medium text-indigo-700 hover:text-indigo-900 disabled:text-slate-400"
        >
          {loading === "magic" ? "Sending link..." : "Email me a sign-in link"}
        </button>
        <Link className="font-medium text-slate-600 hover:text-indigo-700" to="/forgot">
          Forgot password?
        </Link>
      </div>
      <p className="mt-6 text-center text-sm text-slate-600">
        New to Snip?{" "}
        <Link className="font-semibold text-indigo-700 hover:text-indigo-900" to="/signup">
          Create a workspace
        </Link>
      </p>
    </AuthLayout>
  );
}

export default LoginPage;
