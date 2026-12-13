const rules = [
  ["length", "At least 12 characters"],
  ["case", "Uppercase and lowercase letters"],
  ["number", "At least one number"],
  ["symbol", "At least one symbol"],
];

export function getPasswordChecks(password) {
  return {
    length: password.length >= 12 && password.length <= 72,
    case: /[a-z]/.test(password) && /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };
}

function PasswordRequirements({ password }) {
  const checks = getPasswordChecks(password);
  const score = Object.values(checks).filter(Boolean).length;

  return (
    <div className="mt-3">
      <div
        className="h-1.5 overflow-hidden rounded-full bg-slate-100"
        role="meter"
        aria-label="Password strength"
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={score}
      >
        <div
          className={`h-full rounded-full transition-all ${
            score < 2 ? "bg-red-500" : score < 4 ? "bg-amber-500" : "bg-green-600"
          }`}
          style={{ width: `${score * 25}%` }}
        />
      </div>
      <ul className="mt-3 grid gap-1.5 text-xs text-slate-500 sm:grid-cols-2">
        {rules.map(([key, label]) => (
          <li key={key} className={checks[key] ? "text-green-700" : ""}>
            <span aria-hidden="true" className="mr-1.5">
              {checks[key] ? "✓" : "○"}
            </span>
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PasswordRequirements;
