function Field({
  id,
  label,
  helperText,
  error,
  className = "",
  ...inputProps
}) {
  const messageId = `${id}-message`;
  const message = error || helperText;

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? messageId : undefined}
        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100"
        {...inputProps}
      />
      {message && (
        <p
          id={messageId}
          className={`mt-1.5 text-xs ${error ? "text-red-600" : "text-slate-500"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}

export default Field;
