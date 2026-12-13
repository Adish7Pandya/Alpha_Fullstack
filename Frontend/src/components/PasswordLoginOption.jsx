import { useState } from "react";
import Button from "./Button.jsx";
import PasswordField from "./PasswordField.jsx";

function PasswordLoginOption({ email, loading, busy, onSignIn, onReveal }) {
  const [password, setPassword] = useState("");

  if (!onReveal) {
    return (
      <form className="space-y-4" onSubmit={(event) => onSignIn(event, password)}>
        <PasswordField
          id="password"
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          maxLength={72}
        />
        <Button
          type="submit"
          variant="secondary"
          className="w-full"
          loading={loading}
          loadingText="Signing in..."
          disabled={busy}
        >
          Sign in with password
        </Button>
      </form>
    );
  }

  return (
    <Button
      variant="secondary"
      className="w-full"
      disabled={!email || busy}
      onClick={onReveal}
    >
      Sign in with password
    </Button>
  );
}

export default PasswordLoginOption;
