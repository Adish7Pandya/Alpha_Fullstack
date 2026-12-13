import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { magicLogin } from "../api.js";
import Alert from "../components/Alert.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import Button from "../components/Button.jsx";

function MagicPage() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [error, setError] = useState("");
  const requestRef = useRef(null);

  useEffect(() => {
    let active = true;
    if (!token) {
      setError("This sign-in link is invalid or has expired.");
      return () => { active = false; };
    }
    if (!requestRef.current || requestRef.current.token !== token) {
      requestRef.current = { token, promise: magicLogin(token) };
    }
    requestRef.current.promise
      .then(() => {
        if (active) window.location.replace("/home");
      })
      .catch(() => {
        if (active) setError("This sign-in link is invalid or has expired.");
      });
    return () => { active = false; };
  }, [token]);

  return (
    <AuthLayout>
      {!error ? (
        <div className="py-4 text-center">
          <div
            className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-700"
            role="status"
            aria-label="Signing you in"
          />
          <h1 className="mt-5 text-xl font-semibold text-slate-900">
            Signing you in...
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            This will only take a moment.
          </p>
        </div>
      ) : (
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-slate-900">
            Link expired
          </h1>
          <Alert type="error" className="mt-4">
            {error}
          </Alert>
          <Link to="/login" className="mt-5 inline-block w-full">
            <Button className="w-full">Back to sign in</Button>
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}

export default MagicPage;
