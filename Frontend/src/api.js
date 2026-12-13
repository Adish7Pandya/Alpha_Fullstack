// Send requests through the Vite proxy and include the login cookie.
async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: "include",
  });
  const responseText = await response.text();
  let data = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = { detail: responseText };
    }
  }

  if (!response.ok) {
    const detail = data?.detail;
    const message = Array.isArray(detail)
      ? detail
          .map((item) => (typeof item === "string" ? item : item.msg))
          .filter(Boolean)
          .join("; ")
      : detail;
    const error = new Error(
      message || `Request failed with status ${response.status}`,
    );

    error.status = response.status;
    throw error;
  }

  return data;
}

function post(path, body) {
  return request(path, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export const signup = (details) => post("/auth/signup", details);
export const verifyOtp = (details) => post("/auth/otp/verify", details);
export const requestOtp = (email) => post("/auth/otp/request", { email });
export const login = (details) => post("/auth/login", details);
export const requestMagicLink = (email) =>
  post("/auth/magic/request", { email });
export const requestPasswordReset = (email) =>
  post("/auth/password/forgot", { email });
export const resetPassword = (details) =>
  post("/auth/password/reset", details);
export const getCurrentUser = () => request("/auth/me");
export const logout = () => post("/auth/logout", {});

export function magicLogin(token) {
  return request(`/auth/magic?token=${encodeURIComponent(token)}`);
}
