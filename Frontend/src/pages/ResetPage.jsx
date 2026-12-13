import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { resetPassword } from "../api.js";
import Alert from "../components/Alert.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import Button from "../components/Button.jsx";
import PasswordField from "../components/PasswordField.jsx";
import PasswordRequirements, {
  getPasswordChecks,
} from "../components/PasswordRequirements.jsx";

function ResetPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const passwordIsValid = Object.values(getPasswordChecks(password)).every(Boolean);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!token) {
      setError("This reset link is invalid or has expired. Request a new one.");
      return;
    }
    if (password !== confirm) {
      setError("The passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await resetPassword({ token, new_password: password });
      setSuccess(true);
      window.setTimeout(
        () => navigate("/login", { replace: true, state: { message: "Password changed, log in again." } }),
        1200,
      );
    } catch (requestError) {
      setError(requestError.status === 400 ? "This reset link is invalid or has expired." : requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Choose a new password
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Make sure it’s strong and different from your old password.
      </p>
      {!token && (
        <Alert type="warning" className="mt-5">
          This reset link is missing its token. Request a new reset link.
        </Alert>
      )}
      <form className="mt-6 space-y-4" onSubmit={submit}>
        <div>
          <PasswordField
            id="password"
            label="New password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            maxLength={72}
          />
          <PasswordRequirements password={password} />
        </div>
        <PasswordField
          id="confirm"
          label="Confirm new password"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          required
          maxLength={72}
        />
        {error && <Alert type="error">{error}</Alert>}
        {success && (
          <Alert type="success">Password changed. Taking you back to sign in...</Alert>
        )}
        <Button
          type="submit"
          className="w-full"
          loading={loading}
          loadingText="Updating password..."
          disabled={!token || !passwordIsValid || password !== confirm || success}
          success={success}
        >
          Update password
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

export default ResetPage;
