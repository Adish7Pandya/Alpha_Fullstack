import { useState } from "react";
import { Link } from "react-router-dom";
import { requestPasswordReset } from "../api.js";
import Alert from "../components/Alert.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import Button from "../components/Button.jsx";
import Field from "../components/Field.jsx";

function ForgotPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSent(false);
    setLoading(true);
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Reset your password
      </h1>
      <p className="mt-2 text-sm leading-6 text-slate-500">
        Enter your work email. If the email exists, a reset link will be sent.
      </p>
      <form className="mt-6 space-y-4" onSubmit={submit}>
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
        {sent && (
          <Alert type="success">
            If the email exists, a reset link was sent. Check your inbox.
          </Alert>
        )}
        <Button type="submit" className="w-full" loading={loading} loadingText="Sending link...">
          Send reset link
        </Button>
      </form>
      <p className="mt-5 text-center text-sm">
        <Link className="font-semibold text-indigo-700 hover:text-indigo-900" to="/login">
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

export default ForgotPage;
