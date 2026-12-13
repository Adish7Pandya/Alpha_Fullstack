import { useState } from "react";
import Field from "./Field.jsx";

function PasswordField({ id = "password", label = "Password", ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Field
        id={id}
        label={label}
        type={visible ? "text" : "password"}
        className="[&_input]:pr-16"
        {...props}
      />
      <button
        type="button"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
        className="absolute right-3 top-9 rounded px-1 py-1 text-xs font-medium text-slate-600 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  );
}

export default PasswordField;
