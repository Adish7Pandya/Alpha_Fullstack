import { useRef } from "react";

function OtpInput({ value = "", onChange, onComplete, disabled = false }) {
  const inputRefs = useRef([]);
  const digits = value.padEnd(6, " ").slice(0, 6).split("");

  function updateCode(nextDigits) {
    const nextCode = nextDigits.slice(0, 6).join("");
    onChange(nextCode);

    if (/^\d{6}$/.test(nextCode)) {
      onComplete?.(nextCode);
    }
  }

  function handleChange(index, inputValue) {
    const entered = inputValue.replace(/\D/g, "").slice(-6);

    if (entered.length > 1) {
      const pastedDigits = entered.slice(0, 6).split("");
      while (pastedDigits.length < 6) pastedDigits.push(" ");
      updateCode(pastedDigits);
      inputRefs.current[Math.min(entered.length, 5)]?.focus();
      return;
    }

    const nextDigits = [...digits];
    nextDigits[index] = entered || " ";
    updateCode(nextDigits);

    if (entered && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index, event) {
    if (event.key === "Backspace" && digits[index] === " " && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(event) {
    const pastedCode = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (pastedCode) {
      event.preventDefault();
      const nextDigits = pastedCode.split("");
      while (nextDigits.length < 6) nextDigits.push(" ");
      updateCode(nextDigits);
      inputRefs.current[Math.min(pastedCode.length, 5)]?.focus();
    }
  }

  return (
    <div
      role="group"
      aria-label="Six-digit verification code"
      className="flex justify-between gap-2"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <input
          key={index}
          ref={(element) => {
            inputRefs.current[index] = element;
          }}
          aria-label={`Code digit ${index + 1}`}
          autoComplete={index === 0 ? "one-time-code" : "off"}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={index === 0 ? 6 : 1}
          value={digits[index] === " " ? "" : digits[index]}
          disabled={disabled}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          className="h-12 min-w-0 flex-1 rounded-lg border border-slate-300 text-center text-lg font-semibold text-slate-900 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-100"
        />
      ))}
    </div>
  );
}

export default OtpInput;
