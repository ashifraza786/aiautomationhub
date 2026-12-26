import { useRef, useState } from "react";
import { trpc } from "@/lib/trpc";

const stamp = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});
export default function Devices() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const q = trpc.auth.devices.useQuery(undefined, {
    enabled: open,
    refetchInterval: open ? 30000 : false,
    retry: false,
    gcTime: 0,
  });
  const remove = trpc.auth.revokeDevice.useMutation();
  async function revoke(id: string) {
    const all = id === "all";
    if (
      !window.confirm(
        all
          ? "Sign out every founder session, including this one?"
          : "Sign out this remote session?",
      )
    )
      return;
    setMessage("");
    try {
      const result = await remove.mutateAsync(id);
      if (result.success && all) {
        window.location.reload();
        return;
      }
      setMessage(
        result.success
          ? "Remote session signed out."
          : "Session no longer available.",
      );
      await q.refetch();
    } catch {
      setMessage("Could not confirm sign-out. Refresh the session list.");
    }
  }
  return (
    <>
      <button
        className="mb-4 rounded-xl border border-white/30 p-3 text-sm"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        Sessions & devices
      </button>
      <dialog
        ref={dialog}
        onClose={() => {
          setOpen(false);
          setMessage("");
        }}
        className="m-auto max-h-[88vh] w-[min(94vw,44rem)] space-y-4 overflow-auto rounded-2xl bg-white p-6 text-slate-900 backdrop:bg-black/60"
      >
        <header className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Founder sessions</h2>
          <button onClick={() => dialog.current?.close()}>Close</button>
        </header>
        <p className="text-sm">
          Times in IST. Browser labels are estimates. Last request includes
          background refreshes and updates about once a minute.
        </p>
        <button
          className="underline"
          onClick={() => q.refetch()}
          disabled={q.isFetching}
        >
          {q.isFetching ? "Refreshing…" : "Refresh list"}
        </button>
        <p role="status">{message}</p>
        {q.isError ? (
          <p role="alert">Unable to load sessions. Refresh or sign in again.</p>
        ) : (
          q.data?.map((d) => (
            <article key={d.id} className="space-y-3 rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong>{d.label}</strong>
                {d.current ? (
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-950">
                    This session
                  </span>
                ) : (
                  <button
                    className="text-red-800 underline"
                    disabled={remove.isPending}
                    onClick={() => revoke(d.id)}
                  >
                    Sign out device
                  </button>
                )}
              </div>
              <dl className="grid gap-3 text-sm sm:grid-cols-3">
                {(
                  [
                    ["Signed in", d.created],
                    ["Last request", d.seen],
                    ["Expires", d.expires],
                  ] as const
                ).map(([label, time]) => (
                  <div key={label}>
                    <dt className="text-slate-600">{label}</dt>
                    <dd>{stamp.format(time)}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))
        )}
        <button
          className="rounded-xl bg-red-800 px-4 py-3 text-white"
          disabled={remove.isPending}
          onClick={() => revoke("all")}
        >
          Sign out all founder devices
        </button>
      </dialog>
    </>
  );
}
