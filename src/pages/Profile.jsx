import { useEffect, useId, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import {
  ArrowUpRight, CalendarDays, Eye, EyeOff, House,
  LockKeyhole, LogOut, UserRound,
} from "lucide-react";
import { createClient } from "../lib/client";
import { useUser } from "../lib/useUser";
import Navbar from "../components/Navbar";
import LoadingAnimation from "../components/LoadingAnimation";
import { Button } from "../components/ui/button";

const { auth } = createClient();
const profileUrl = () => new URL("/profile", window.location.origin).href;
const recoveryUrl = () => new URL("/profile?reset=1", window.location.origin).href;

async function check(request) {
  const { data, error } = await request;
  if (error) throw error;
  return data;
}

// Each form has its own loading state and blocks overlapping requests.
function useRequest(initialMessage = "") {
  const locked = useRef(false);
  const [pending, setPending] = useState("");
  const [notice, setNotice] = useState({
    message: initialMessage, error: false,
  });

  function clearNotice() {
    setNotice({ message: "", error: false });
  }

  async function run(action, task) {
    if (locked.current) return;
    locked.current = true;
    setPending(action);
    clearNotice();

    try {
      const message = await task();
      if (message) setNotice({ message, error: false });
    } catch (error) {
      setNotice({
        message: error instanceof Error ? error.message : "Please try again.",
        error: true,
      });
    } finally {
      locked.current = false;
      setPending("");
    }
  }

  return { pending, notice, clearNotice, run };
}

function Notice({ notice }) {
  return (
    <p
      role={notice.error ? "alert" : "status"}
      className={notice.error ? "text-sm text-red-600" : "text-sm text-green-700"}
    >
      {notice.message}
    </p>
  );
}

function ActionButton({ busy, children, ...props }) {
  return (
    <Button {...props} disabled={busy || props.disabled}>
      {busy ? <span className="d-loading d-loading-spinner" aria-hidden="true" /> : null}
      {busy ? "Please wait..." : children}
    </Button>
  );
}

function PasswordField({ name = "password", label = "Password", isNew = false }) {
  const [visible, setVisible] = useState(false);
  const id = useId();

  return (
    <div className="grid gap-1">
      <label htmlFor={id}>{label}</label>
      <div className="relative">
        <input
          id={id}
          className="d-input w-full pr-12"
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={isNew ? "new-password" : "current-password"}
          minLength={isNew ? 8 : 1}
          required
        />
        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

function readNewPassword(fields) {
  const password = String(fields.get("password") ?? "");
  if (password.length < 8) throw new Error("Use at least 8 characters.");
  if (password !== fields.get("confirmPassword")) {
    throw new Error("Passwords do not match.");
  }
  return password;
}

const authCopy = {
  signin: { title: "Welcome back", button: "Sign in" },
  signup: { title: "Create account", button: "Create account" },
  forgot: { title: "Forgot password?", button: "Send reset link" },
  resend: { title: "Confirm your email", button: "Resend confirmation" },
};

function AuthForm({ initialMode = "signin" }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const { pending, notice, clearNotice, run } = useRequest();
  const isSignup = mode === "signup";
  const isPasswordForm = mode === "signin" || isSignup;
  const copy = authCopy[mode];

  function switchMode(next) {
    setMode(next);
    clearNotice();
  }

  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const address = String(fields.get("email") ?? "").trim();

    run(mode, async () => {
      if (mode === "forgot") {
        await check(auth.resetPasswordForEmail(address, { redirectTo: recoveryUrl() }));
        return "If an account exists for this email, check your inbox for a reset link.";
      }

      if (mode === "resend") {
        await check(auth.resend({
          type: "signup",
          email: address,
          options: { emailRedirectTo: profileUrl() },
        }));
        return "Check your inbox for the confirmation email.";
      }

      if (isSignup) {
        const full_name = String(fields.get("name") ?? "").trim();
        if (!full_name) throw new Error("Enter your full name.");

        const data = await check(auth.signUp({
          email: address,
          password: readNewPassword(fields),
          options: {
            data: { full_name },
            emailRedirectTo: profileUrl(),
          },
        }));

        return data?.session
          ? ""
          : "Check your email for a confirmation link before signing in.";
      }

      await check(auth.signInWithPassword({
        email: address,
        password: String(fields.get("password") ?? ""),
      }));
    });
  }

  function signInGoogle() {
    run("google", async () => {
      await check(auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: profileUrl() },
      }));
    });
  }

  return (
    <form onSubmit={submit}>
      <UserRound size={28} aria-hidden="true" />
      <h1>{copy.title}</h1>
      {mode === "forgot" && <p>Enter your email to receive a password reset link.</p>}
      {mode === "resend" && <p>Enter the email you registered with.</p>}

      <fieldset disabled={Boolean(pending)} className="grid gap-4">
        {isPasswordForm && (
          <>
            <ActionButton
              type="button"
              variant="outline"
              busy={pending === "google"}
              onClick={signInGoogle}
            >
              <FcGoogle size={20} aria-hidden="true" /> Continue with Google
            </ActionButton>
            <div className="flex items-center gap-3 text-xs opacity-70">
              <span className="flex-1 border-t" />
              or continue with email
              <span className="flex-1 border-t" />
            </div>
          </>
        )}

        {isSignup && (
          <label>
            Full name
            <input className="d-input" name="name" autoComplete="name" required maxLength={80} />
          </label>
        )}

        <label>
          Email
          <input
            className="d-input"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        {isPasswordForm && <PasswordField key={mode} isNew={isSignup} />}
        {isSignup && (
          <>
            <PasswordField name="confirmPassword" label="Confirm password" isNew />
            <small>Use at least 8 characters.</small>
          </>
        )}

        {mode === "signin" && (
          <button type="button" className="text-right text-sm" onClick={() => switchMode("forgot")}>
            Forgot password?
          </button>
        )}

        <ActionButton type="submit" busy={pending === mode}>
          {copy.button}
        </ActionButton>

        {mode === "signin" ? (
          <>
            <button type="button" onClick={() => switchMode("signup")}>
              New here? Create account
            </button>
            <button type="button" className="text-sm" onClick={() => switchMode("resend")}>
              Resend confirmation email
            </button>
          </>
        ) : (
          <button type="button" onClick={() => switchMode("signin")}>
            {isSignup ? "Already registered? Sign in" : "Back to sign in"}
          </button>
        )}
      </fieldset>
      <Notice notice={notice} />
    </form>
  );
}

function ProfileForm({ user, initialMessage }) {
  const originalName = String(user.user_metadata?.full_name || user.user_metadata?.name || "");
  const [name, setName] = useState(originalName);
  const [savedName, setSavedName] = useState(originalName);
  const { pending, notice, run } = useRequest(initialMessage);
  const displayName = savedName || user.email?.split("@")[0] || "there";
  const initials = displayName.trim().split(/\s+/).slice(0, 2)
    .map((part) => part[0]?.toUpperCase()).join("") || "U";
  const hasChanges = Boolean(name.trim()) && name.trim() !== savedName.trim();

  // Keep the baseline current after a Supabase USER_UPDATED event.
  useEffect(() => {
    setSavedName(originalName);
    setName(originalName);
  }, [originalName]);

  function submit(event) {
    event.preventDefault();
    if (!hasChanges) return;
    const full_name = name.trim();

    run("save", async () => {
      await check(auth.updateUser({ data: { full_name } }));
      setSavedName(full_name);
      setName(full_name);
      return "Profile saved.";
    });
  }

  return (
    <form onSubmit={submit}>
      <div className="flex items-center gap-3">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border text-lg font-semibold" aria-hidden="true">
          {initials}
        </div>
        <div className="min-w-0">
          <h1>Welcome, {displayName.split(/\s+/)[0]}</h1>
          <p className="break-all text-sm">{user.email}</p>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Link to="/property" className="grid gap-2 rounded-lg border p-3">
          <House size={20} aria-hidden="true" />
          <span className="flex items-center justify-between gap-2">Browse properties <ArrowUpRight size={16} /></span>
        </Link>
        <Link to="/connect" className="grid gap-2 rounded-lg border p-3">
          <CalendarDays size={20} aria-hidden="true" />
          <span className="flex items-center justify-between gap-2">Book a site visit <ArrowUpRight size={16} /></span>
        </Link>
      </div>

      <fieldset disabled={Boolean(pending)} className="grid gap-4">
        <h2 className="font-semibold">Personal information</h2>
        <label>
          Full name
          <input
            className="d-input"
            name="name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={80}
          />
        </label>
        <label>
          Email address
          <input className="d-input" value={user.email || ""} readOnly type="email" />
        </label>
        <ActionButton type="submit" busy={pending === "save"} disabled={!hasChanges}>
          Save changes
        </ActionButton>

        <h2 className="border-t pt-4 font-semibold">Account security</h2>
        {user.email && (
          <ActionButton
            type="button"
            variant="outline"
            busy={pending === "reset"}
            onClick={() => run("reset", async () => {
              await check(auth.resetPasswordForEmail(user.email, { redirectTo: recoveryUrl() }));
              return "Check your email for a password reset link.";
            })}
          >
            <LockKeyhole size={17} aria-hidden="true" /> Reset password by email
          </ActionButton>
        )}
        <ActionButton
          type="button"
          variant="outline"
          busy={pending === "signout"}
          onClick={() => run("signout", () => check(auth.signOut()).then(() => ""))}
        >
          <LogOut size={17} aria-hidden="true" /> Sign out
        </ActionButton>
      </fieldset>
      <Notice notice={notice} />
    </form>
  );
}

function ResetPassword({ user, onComplete, onExit }) {
  const { pending, notice, run } = useRequest();

  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);

    run("update", async () => {
      const password = readNewPassword(fields);
      await check(auth.updateUser({ password }));
      onComplete();
    });
  }

  return (
    <form onSubmit={submit}>
      <LockKeyhole size={28} aria-hidden="true" />
      <h1>Reset your password</h1>
      {user ? (
        <>
          <p>Choose a new password for {user.email}.</p>
          <fieldset disabled={Boolean(pending)} className="grid gap-4">
            <PasswordField label="New password" isNew />
            <PasswordField name="confirmPassword" label="Confirm new password" isNew />
            <small>Use at least 8 characters.</small>
            <ActionButton type="submit" busy={pending === "update"}>
              Update password
            </ActionButton>
            <button type="button" onClick={onExit}>Back to my profile</button>
          </fieldset>
        </>
      ) : (
        <>
          <p>This reset link is missing a valid session or has expired.</p>
          <Button type="button" onClick={onExit}>Request a new reset link</Button>
        </>
      )}
      <Notice notice={notice} />
    </form>
  );
}

export default function Profile() {
  const user = useUser();
  const [searchParams, setSearchParams] = useSearchParams();
  const [recoveryEvent, setRecoveryEvent] = useState(false);
  const [initialMode, setInitialMode] = useState("signin");
  const [profileMessage, setProfileMessage] = useState("");
  const recovering = recoveryEvent || searchParams.get("reset") === "1";

  useEffect(() => {
    const { data } = auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setRecoveryEvent(true);
      if (event === "SIGNED_OUT") setProfileMessage("");
    });
    return () => data.subscription.unsubscribe();
  }, []);

  function leaveRecovery() {
    if (!user) setInitialMode("forgot");
    setRecoveryEvent(false);
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.delete("reset");
      return next;
    }, { replace: true });
  }

  return (
    <>
      <Navbar />
      {user === undefined ? (
        <LoadingAnimation label="Checking your session" />
      ) : (
        <main className="account">
          <div className="account-photo" aria-hidden="true" />
          {recovering ? (
            <ResetPassword
              key={user?.id || "recovery-guest"}
              user={user}
              onExit={leaveRecovery}
              onComplete={() => {
                setProfileMessage("Password updated successfully.");
                leaveRecovery();
              }}
            />
          ) : user ? (
            <ProfileForm key={user.id} user={user} initialMessage={profileMessage} />
          ) : (
            <AuthForm key={initialMode} initialMode={initialMode} />
          )}
        </main>
      )}
    </>
  );
}
