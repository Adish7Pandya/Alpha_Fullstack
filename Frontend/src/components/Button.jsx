const variants = {
  primary: "bg-indigo-700 text-white hover:bg-indigo-800 focus-visible:ring-indigo-300",
  secondary:
    "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus-visible:ring-slate-300",
  quiet: "bg-transparent text-indigo-700 hover:bg-indigo-50 focus-visible:ring-indigo-300",
};

function Button({
  children,
  variant = "primary",
  loading = false,
  loadingText = "Please wait...",
  success = false,
  error = false,
  disabled = false,
  className = "",
  type = "button",
  ...buttonProps
}) {
  let stateColor = variants[variant] || variants.primary;

  if (success) {
    stateColor = "bg-green-700 text-white hover:bg-green-800 focus-visible:ring-green-300";
  } else if (error) {
    stateColor = "bg-red-700 text-white hover:bg-red-800 focus-visible:ring-red-300";
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${stateColor} ${className}`}
      {...buttonProps}
    >
      {loading ? loadingText : children}
    </button>
  );
}

export default Button;
