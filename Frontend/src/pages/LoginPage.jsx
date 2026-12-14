import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login, requestMagicLink, requestOtp } from "../api.js";
import Alert from "../components/Alert.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import Button from "../components/Button.jsx";
import Field from "../components/Field.jsx";
import PasswordField from "../components/PasswordField.jsx";

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState(location.state?.message || "");

  async function signInWithPassword() {
    if (!password) {
      setError("Enter your password or choose another sign-in method.");
      return;
    }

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

  async function sendCode() {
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

  async function submit(event) {
    event.preventDefault();
    const action = event.nativeEvent.submitter?.value || "password";
    if (action === "code") {
      await sendCode();
    } else if (action === "magic") {
      await sendMagicLink();
    } else {
      await signInWithPassword();
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Sign in to Snip
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Sign in with your email and password, or choose another option.
      </p>
      <form className="mt-6 space-y-4" onSubmit={submit}>
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <PasswordField
          id="password"
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          maxLength={72}
          helperText="Only needed when signing in with your password."
        />
        {error && <Alert type="error">{error}</Alert>}
        {message && <Alert type="success">{message}</Alert>}
        <Button
          type="submit"
          name="action"
          value="password"
          className="w-full"
          loading={loading === "password"}
          loadingText="Signing in..."
          disabled={Boolean(loading)}
        >
          Sign in
        </Button>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="h-px flex-1 bg-slate-200" />
          OR
          <span className="h-px flex-1 bg-slate-200" />
        </div>
        <a
          href="/auth/google/login"
          className="flex min-h-11 w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
        >
          <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 3)" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.72 7.18l7.66 5.94c4.47-4.13 7.1-10.2 7.1-17.59Z" />
            <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z" transform="translate(0 3)" />
            <path fill="#34A853" d="M24 48c6.47 0 11.91-2.13 15.88-5.86l-7.66-5.94c-2.13 1.43-4.85 2.3-8.22 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" transform="translate(0 -3)" />
          </svg>
          Continue with Google
        </a>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="h-px flex-1 bg-slate-200" />
          OR
          <span className="h-px flex-1 bg-slate-200" />
        </div>
        <Button
          type="submit"
          name="action"
          value="code"
          variant="secondary"
          className="w-full"
          loading={loading === "code"}
          loadingText="Sending code..."
          disabled={Boolean(loading)}
        >
          Sign in with an email code
        </Button>
        <Button
          type="submit"
          name="action"
          value="magic"
          variant="quiet"
          className="w-full"
          loading={loading === "magic"}
          loadingText="Sending link..."
          disabled={Boolean(loading)}
        >
          Email me a magic sign-in link
        </Button>
      </form>
      <p className="mt-4 text-center text-sm">
        <Link className="font-medium text-slate-600 hover:text-indigo-700" to="/forgot">
          Forgot password?
        </Link>
      </p>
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
