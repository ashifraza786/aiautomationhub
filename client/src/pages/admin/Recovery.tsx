import { useEffect, useRef, useState } from "react";
import { trpc } from "@/lib/trpc";
const field = "block w-full rounded-lg border p-3 mt-1";
export default function Recovery({ manage }: { manage: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [lost, setLost] = useState(false);
  const [codes, show] = useState<string[]>([]);
  const [challenge, setChallenge] = useState<{
    qr: string;
    ticket: string;
  } | null>(null);
  const [message, say] = useState("");
  const opts = { gcTime: 0, retry: false };
  const issue = trpc.auth.issueCodes.useMutation(opts);
  const recover = trpc.auth.recoverPassword.useMutation(opts);
  const start = trpc.auth.replaceStart.useMutation(opts);
  const finish = trpc.auth.replaceFinish.useMutation(opts);
  const busy = [issue, recover, start, finish].some((m) => m.isPending);
  useEffect(() => {
    if (!challenge && !codes.length) return;
    const timer = setTimeout(() => dialog.current?.close(), 300000);
    return () => clearTimeout(timer);
  }, [challenge, codes]);
  const title = manage
    ? "Backup codes"
    : lost
      ? "Replace authenticator"
      : "Reset founder password";
  return (
    <div className={manage ? "mb-4 text-sm" : "mx-auto my-4 text-center"}>
      <button
        type="button"
        className={
          manage ? "rounded-xl border border-white/30 p-3" : "underline"
        }
        onClick={() => dialog.current?.showModal()}
      >
        {manage ? "Backup codes" : "Forgot password or lost authenticator?"}
      </button>
      <dialog
        ref={dialog}
        className="m-auto max-h-[90vh] w-[min(94vw,30rem)] overflow-auto rounded-2xl bg-white p-6 text-left text-slate-900 backdrop:bg-black/60"
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
        onClose={() => {
          setChallenge(null);
          show([]);
          say("");
          setLost(false);
          dialog.current?.querySelector("form")?.reset();
        }}
      >
        <header className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold">{title}</h2>
          <button disabled={busy} onClick={() => dialog.current?.close()}>
            Close
          </button>
        </header>
        {codes.length ? (
          <>
            <p>
              Save these eight one-time codes offline now. Closing this window
              or waiting five minutes hides them. Previous codes are invalid.
            </p>
            <ul className="my-4 space-y-2 rounded-lg bg-slate-100 p-3 font-mono text-sm">
              {codes.map((c, i) => (
                <li className="break-all" key={i}>
                  {c}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            {!manage && !challenge && (
              <button
                className="mb-4 underline"
                disabled={busy}
                onClick={() => {
                  setLost(!lost);
                  say("");
                }}
              >
                {lost ? "Forgot password instead?" : "Lost your authenticator?"}
              </button>
            )}
            <form
              key={title + Boolean(challenge)}
              className="space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const data = new FormData(form),
                  get = (k: string) => String(data.get(k) ?? "");
                const password = get("password"),
                  code = get("code"),
                  backup = get("backup");
                say("");
                if (
                  !manage &&
                  !lost &&
                  (password.trim().length < 15 || password !== get("confirm"))
                ) {
                  say("Enter 15–128 characters and confirm the same password.");
                  return;
                }
                if (
                  manage &&
                  !window.confirm("Replace all existing backup codes?")
                )
                  return;
                form.reset();
                try {
                  if (manage) {
                    const result = await issue.mutateAsync({ password, code });
                    if (result) {
                      show(result);
                      return;
                    }
                  } else if (lost && !challenge) {
                    const result = await start.mutateAsync({
                      password,
                      backup,
                    });
                    if (result) {
                      setChallenge(result);
                      return;
                    }
                  } else {
                    const ok = challenge
                      ? await finish.mutateAsync({
                          ticket: challenge.ticket,
                          code,
                        })
                      : await recover.mutateAsync({ backup, password, code });
                    if (ok) {
                      window.alert(
                        "Recovery complete. All founder sessions ended. Use a fresh code if MFA is enabled.",
                      );
                      window.location.reload();
                      return;
                    }
                  }
                  say(
                    "Verification failed. Check your details and use a fresh code.",
                  );
                } catch {
                  say(
                    "Could not confirm recovery. Check your connection and try signing in.",
                  );
                } finally {
                  issue.reset();
                  recover.reset();
                  start.reset();
                  finish.reset();
                }
              }}
            >
              {challenge ? (
                <>
                  <p>
                    Scan this private QR with the new authenticator. Verify
                    within five minutes. Your previous authenticator stays
                    active until confirmation.
                  </p>
                  <img
                    src={challenge.qr}
                    alt="Private replacement authenticator QR"
                    className="mx-auto w-full max-w-72"
                  />
                </>
              ) : (
                <>
                  <p>
                    {manage
                      ? "Generate eight new codes. Each can recover one password or replace one lost authenticator. Use a fresh OTP if enabled."
                      : lost
                        ? "Use your current password and an unused backup code to pair a new phone."
                        : "Use a saved backup code and, if enabled, your current authenticator. All founder sessions will end."}
                  </p>
                  {!manage && (
                    <label className="block">
                      Backup code
                      <input
                        className={field}
                        name="backup"
                        type="password"
                        required
                        autoComplete="off"
                        maxLength={50}
                      />
                    </label>
                  )}
                  <label className="block">
                    {manage || lost
                      ? "Current password"
                      : "New password (15–128 characters)"}
                    <input
                      className={field}
                      name="password"
                      type="password"
                      required
                      maxLength={128}
                      autoComplete={
                        manage || lost ? "current-password" : "new-password"
                      }
                    />
                  </label>
                  {!manage && !lost && (
                    <label className="block">
                      Confirm password
                      <input
                        className={field}
                        name="confirm"
                        type="password"
                        required
                        maxLength={128}
                        autoComplete="new-password"
                      />
                    </label>
                  )}
                </>
              )}
              {(!lost || challenge) && (
                <label className="block">
                  {challenge
                    ? "New authenticator code"
                    : "Authenticator code if enabled"}
                  <input
                    className={field}
                    name="code"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required={!!challenge}
                    autoComplete="one-time-code"
                  />
                </label>
              )}
              <p role="alert">{message}</p>
              <button
                className="rounded-xl bg-emerald-900 px-4 py-3 text-white"
                disabled={busy}
              >
                {busy
                  ? "Checking…"
                  : manage
                    ? "Generate backup codes"
                    : challenge
                      ? "Verify replacement"
                      : lost
                        ? "Show replacement QR"
                        : "Reset password"}
              </button>
            </form>
          </>
        )}
      </dialog>
    </div>
  );
}
