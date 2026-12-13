const styles = {
  success: "border-green-200 bg-green-50 text-green-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  error: "border-red-200 bg-red-50 text-red-800",
  info: "border-indigo-200 bg-indigo-50 text-indigo-800",
};

function Alert({ type = "info", children, className = "" }) {
  const role = type === "error" ? "alert" : "status";

  return (
    <div
      role={role}
      className={`rounded-lg border px-3.5 py-3 text-sm ${styles[type] || styles.info} ${className}`}
    >
      {children}
    </div>
  );
}

export default Alert;
