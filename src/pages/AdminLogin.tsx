import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { AlertTriangle, Lock, ShieldCheck } from "lucide-react";
import { ADMIN_SESSION_KEY } from "../utils/adminSession";
import { Card, Container, Field } from "../components/ui";
import Button from "../components/ui/Button";
import { Input } from "../components/ui/Input";

const ADMIN_PASSWORD = (import.meta.env.VITE_ADMIN_PANEL_PASSWORD as string | undefined)?.trim();

const AdminLogin = () => {
  const navigate = useNavigate();
  const [passwordInput, setPasswordInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ADMIN_PASSWORD) {
      setError("Missing VITE_ADMIN_PANEL_PASSWORD in env");
      toast.error("Missing VITE_ADMIN_PANEL_PASSWORD in env");
      return;
    }

    if (passwordInput.trim() !== ADMIN_PASSWORD) {
      setError("That password doesn't match.");
      toast.error("Wrong admin password");
      return;
    }

    setError(null);
    localStorage.setItem(ADMIN_SESSION_KEY, "ok");
    setPasswordInput("");
    toast.success("Admin unlocked");
    navigate("/admin/products");
  };

  return (
    <div className="bg-subtle">
      <Container className="flex min-h-[70vh] items-center justify-center py-14">
        <Card padding="lg" variant="raised" className="w-full max-w-md">
          <span
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand"
            aria-hidden
          >
            <Lock size={20} />
          </span>
          <h1 className="lm-heading-2 mt-5">Admin sign in</h1>
          <p className="lm-body-sm mt-2">
            Enter the panel password to manage products and orders.
          </p>

          {!ADMIN_PASSWORD ? (
            <p className="mt-5 flex items-start gap-2 rounded-xl border border-warning/30 bg-warning-soft px-3.5 py-3 text-xs leading-relaxed text-warning">
              <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden />
              <span>
                <code>VITE_ADMIN_PANEL_PASSWORD</code> is not set in <code>.env.local</code>, so
                sign-in is disabled.
              </span>
            </p>
          ) : null}

          <form onSubmit={onLogin} className="mt-6 space-y-4">
            <Field label="Admin password" error={error}>
              {({ id, status }) => (
                <Input
                  id={id}
                  type="password"
                  status={status}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (error) setError(null);
                  }}
                />
              )}
            </Field>

            <Button type="submit" size="lg" fullWidth disabled={!ADMIN_PASSWORD}>
              Open dashboard
            </Button>
          </form>

          <p className="mt-5 flex items-center gap-2 text-xs text-muted">
            <ShieldCheck size={13} aria-hidden />
            Sessions are stored locally on this device only.
          </p>
        </Card>
      </Container>
    </div>
  );
};

export default AdminLogin;
