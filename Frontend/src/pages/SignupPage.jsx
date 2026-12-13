import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../api.js";
import Alert from "../components/Alert.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import Button from "../components/Button.jsx";
import Field from "../components/Field.jsx";
import PasswordField from "../components/PasswordField.jsx";
import PasswordRequirements, {
  getPasswordChecks,
} from "../components/PasswordRequirements.jsx";

function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    workspace_name: "",
    password: "",
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signup(form);
      navigate(`/verify?email=${encodeURIComponent(form.email)}&mode=signup`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  const passwordIsValid = Object.values(getPasswordChecks(form.password)).every(
    Boolean,
  );

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Create your workspace
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Start with your work email. We’ll send you a code to verify it.
      </p>
      <form className="mt-6 space-y-4" onSubmit={submit}>
        <Field
          id="full_name"
          name="full_name"
          label="Full name"
          autoComplete="name"
          value={form.full_name}
          onChange={update}
          required
        />
        <Field
          id="email"
          name="email"
          label="Work email"
          type="email"
          autoComplete="email"
          helperText="Use your company email address."
          value={form.email}
          onChange={update}
          required
        />
        <Field
          id="workspace_name"
          name="workspace_name"
          label="Workspace name"
          autoComplete="organization"
          value={form.workspace_name}
          onChange={update}
          required
        />
        <div>
          <PasswordField
            id="password"
            name="password"
            label="Password"
            autoComplete="new-password"
            value={form.password}
            onChange={update}
            required
            maxLength={72}
            helperText="Use a strong password for your Snip account."
          />
          <PasswordRequirements password={form.password} />
        </div>
        <label className="flex items-start gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => setAcceptedTerms(event.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-700 focus:ring-indigo-500"
            required
          />
          <span>I agree to the terms and privacy policy.</span>
        </label>
        {error && <Alert type="error">{error}</Alert>}
        <Button
          type="submit"
          className="w-full"
          loading={loading}
          loadingText="Creating workspace..."
          disabled={!acceptedTerms || !passwordIsValid}
        >
          Create workspace
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link className="font-semibold text-indigo-700 hover:text-indigo-900" to="/login">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

export default SignupPage;
