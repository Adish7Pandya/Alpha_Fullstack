import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, logout } from "../api.js";
import Alert from "../components/Alert.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import Button from "../components/Button.jsx";

function HomePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");
  const userRequestRef = useRef(null);

  useEffect(() => {
    let active = true;
    if (!userRequestRef.current) userRequestRef.current = getCurrentUser();
    userRequestRef.current
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError.status === 401) {
          navigate("/login", { replace: true });
        } else {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [navigate]);

  async function signOut() {
    setError("");
    setSigningOut(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
      setSigningOut(false);
    }
  }

  return (
    <AuthLayout>
      {loading ? (
        <p className="py-5 text-center text-sm text-slate-500" role="status">
          Loading your workspace...
        </p>
      ) : error && !user ? (
        <>
          <h1 className="text-xl font-semibold text-slate-900">
            We couldn’t load your workspace
          </h1>
          <Alert type="error" className="mt-4">{error}</Alert>
          <Button className="mt-5 w-full" onClick={() => window.location.reload()}>
            Try again
          </Button>
        </>
      ) : user ? (
        <>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-indigo-700">Your workspace</p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                Welcome, {user.name}
              </h1>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700">
              {user.role}
            </span>
          </div>
          <p className="mt-3 text-sm text-slate-500">{user.email}</p>
          {error && <Alert type="error" className="mt-5">{error}</Alert>}
          <Button
            className="mt-6 w-full"
            onClick={signOut}
            loading={signingOut}
            loadingText="Signing out..."
            error={Boolean(error)}
          >
            Sign out
          </Button>
        </>
      ) : null}
    </AuthLayout>
  );
}

export default HomePage;
