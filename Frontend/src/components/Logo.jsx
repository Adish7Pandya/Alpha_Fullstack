function Logo({ className = "" }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span
        aria-hidden="true"
        className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-700 text-lg font-bold text-white"
      >
        s/
      </span>
      <span className="text-2xl font-bold tracking-tight text-slate-900">
        snip
      </span>
    </div>
  );
}

export default Logo;
