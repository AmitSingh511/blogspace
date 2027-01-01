import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { loginUser, registerUser } from "../api/auth";

function Auth({ onLogin }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [isLogin, setIsLogin] = useState(
    searchParams.get("mode") !== "register",
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [usernameStatus, setUsernameStatus] = useState({
    value: "",
    message: "",
    available: false,
    checked: false,
    checking: false,
  });

  const normalizedUsername = username.trim().toLowerCase();
  const usernameIsValid = /^[a-z0-9_]{3,30}$/.test(normalizedUsername);

  // Only show the availability result for the exact username checked.
  const statusMatchesInput = usernameStatus.value === normalizedUsername;

  const usernameIsAvailable =
    usernameIsValid &&
    statusMatchesInput &&
    usernameStatus.checked &&
    usernameStatus.available;

  // Check username availability without synchronous state updates
  // in the effect body.
  useEffect(() => {
    if (isLogin) return;

    const value = username.trim().toLowerCase();

    if (!/^[a-z0-9_]{3,30}$/.test(value)) return;

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      setUsernameStatus({
        value,
        message: "Checking availability...",
        available: false,
        checked: false,
        checking: true,
      });

      try {
        const apiUrl = import.meta.env.VITE_API_URL;

        if (!apiUrl) {
          throw new Error("VITE_API_URL is not configured.");
        }

        const response = await fetch(
          `${apiUrl}/api/users/check-username?username=${encodeURIComponent(value)}`,
          { signal: controller.signal },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Could not check username availability.",
          );
        }

        setUsernameStatus({
          value,
          message: data.message || "Username checked.",
          available: data.available === true,
          checked: true,
          checking: false,
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          setUsernameStatus({
            value,
            message: err.message || "Unable to check username. Try again.",
            available: false,
            checked: false,
            checking: false,
          });
        }
      }
    }, 400);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [username, isLogin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!isLogin) {
      if (!name.trim()) {
        setError("Please enter your name.");
        return;
      }

      if (!usernameIsValid) {
        setError(
          "Username must be 3–30 characters and contain only letters, numbers, and underscores.",
        );
        return;
      }

      if (usernameStatus.checking && statusMatchesInput) {
        setError("Please wait for the username check to finish.");
        return;
      }

      if (!usernameIsAvailable) {
        setError(
          statusMatchesInput && usernameStatus.checked
            ? "That username is not available. Please choose another."
            : "Please wait until username availability has been checked.",
        );
        return;
      }
    }

    try {
      setIsSubmitting(true);

      if (isLogin) {
        const data = await loginUser({
          email: normalizedEmail,
          password,
        });

        if (!data?.token) {
          throw new Error(
            "Login response did not contain an authentication token.",
          );
        }

        localStorage.setItem("token", data.token);

        if (typeof onLogin === "function") {
          onLogin();
        }

        navigate("/");
      } else {
        await registerUser({
          name: name.trim(),
          username: normalizedUsername,
          email: normalizedEmail,
          password,
        });

        setIsLogin(true);
        setPassword("");
        setUsername("");
        setSuccess("Account created successfully. Please log in.");
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleMode = () => {
    setIsLogin((current) => !current);
    setError("");
    setSuccess("");
    setPassword("");
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 py-6 text-white">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-72 w-72 rounded-full bg-indigo-400/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Brand */}
        <div className="mb-5 text-center">
          <button
            type="button"
            onClick={() => navigate("/welcome")}
            className="text-2xl font-bold tracking-tight transition-colors hover:text-indigo-300"
          >
            BlogSpace
          </button>

          <p className="mt-3 text-sm text-slate-400">
            {isLogin
              ? "Welcome back. Your ideas are waiting."
              : "Create your space. Start sharing your ideas."}
          </p>
        </div>

        {/* Form card */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
          <div className="mb-5">
            <h1 className="text-2xl font-bold text-white">
              {isLogin ? "Welcome back" : "Create your account"}
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              {isLogin
                ? "Log in to continue exploring and creating."
                : "Join the community and give your ideas a place to live."}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-green-400/20 bg-green-500/10 px-4 py-3 text-sm text-green-300"
            >
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {!isLogin && (
              <>
                {/* Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Name
                  </label>

                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                    placeholder="Your name"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                {/* Username */}
                <div>
                  <label
                    htmlFor="username"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Username
                  </label>

                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase())}
                    required
                    minLength={3}
                    maxLength={30}
                    pattern="[a-z0-9_]{3,30}"
                    title="Use 3–30 letters, numbers, and underscores."
                    autoComplete="username"
                    placeholder="e.g. amit01"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20"
                  />

                  <p
                    aria-live="polite"
                    className={`mt-1 text-xs ${
                      !normalizedUsername
                        ? "text-slate-500"
                        : !usernameIsValid
                          ? "text-red-400"
                          : !statusMatchesInput
                            ? "text-slate-400"
                            : usernameStatus.checking
                              ? "text-slate-400"
                              : usernameStatus.available
                                ? "text-green-400"
                                : usernameStatus.message
                                  ? "text-red-400"
                                  : "text-slate-500"
                    }`}
                  >
                    {!normalizedUsername
                      ? "3–30 characters. Letters, numbers, and underscores only."
                      : !usernameIsValid
                        ? "Use 3–30 letters, numbers, and underscores only."
                        : !statusMatchesInput
                          ? "Checking username availability..."
                          : usernameStatus.message ||
                            "Checking username availability..."}
                  </p>
                </div>
              </>
            )}

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Email / Username
              </label>

              <input
                id="email"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
                placeholder="Email or username"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete={isLogin ? "current-password" : "new-password"}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-indigo-500 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-950/30 transition-all hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting
                ? "Please wait..."
                : isLogin
                  ? "Login"
                  : "Create Account"}
            </button>
          </form>

          {/* Switch mode */}
          <div className="mt-5 border-t border-white/10 pt-4 text-center">
            <p className="text-sm text-slate-400">
              {isLogin ? "Don't have an account?" : "Already have an account?"}
            </p>

            <button
              type="button"
              onClick={toggleMode}
              className="mt-2 text-sm font-semibold text-indigo-300 transition-colors hover:text-indigo-200"
            >
              {isLogin ? "Create an account" : "Login instead"}
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Write freely. Discover ideas. Share what matters.
        </p>
      </div>
    </div>
  );
}

export default Auth;
