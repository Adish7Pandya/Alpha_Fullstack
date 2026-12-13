import Card from "./Card.jsx";
import Logo from "./Logo.jsx";

function AuthLayout({ children, cardClassName = "" }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <Logo className="mb-8" />
      <Card className={`w-full max-w-md ${cardClassName}`}>{children}</Card>
      <p className="mt-6 text-center text-xs text-slate-500">
        Simple links. More control.
      </p>
    </main>
  );
}

export default AuthLayout;
