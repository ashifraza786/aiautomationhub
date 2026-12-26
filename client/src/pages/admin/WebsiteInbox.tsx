import EnquiryActivity from "./EnquiryActivity";
import LeadOwner from "./LeadOwner";
import EnquiryReview, { reviewLabels, type Review } from "./EnquiryReview";
import { channels, type Channel } from "../../../../shared/attribution";
import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
const sources = {
  all: "Both forms",
  contact: "Contact",
  consultation: "Consultation",
};
const date = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});
const field = "min-w-0 rounded-xl border bg-background px-3 py-2";
export default function WebsiteInbox({
  stages,
}: {
  stages: readonly (
    | "new"
    | "contacted"
    | "qualified"
    | "discovery"
    | "proposal_sent"
    | "negotiation"
    | "won"
    | "lost"
    | "on_hold"
    | "closed"
  )[];
}) {
  const queues = { inbox: "Inbox", review: "Spam review", spam: "Spam" };
  const [queue, choose] = useState<keyof typeof queues>("inbox");
  const [owner, setOwner] = useState<"assigned" | "unassigned" | number>();
  const directory = trpc.contact.enquiryOwners.useQuery(undefined, {
    enabled: queue === "inbox",
    gcTime: 0,
    retry: false,
    refetchInterval: 30000,
  });
  const people = directory.data?.people ?? [];
  const [notice, say] = useState("");
  const utils = trpc.useUtils();
  const save = trpc.contact.moderateEnquiry.useMutation();
  async function move(id: number, version: number, action: "spam" | "inbox") {
    if (
      action === "spam" &&
      !window.confirm(
        "Move enquiry #" + id + " to Spam? You can restore it later.",
      )
    )
      return;
    say("");
    try {
      await save.mutateAsync({ id, version, action });
      say(
        "Enquiry #" +
          id +
          (action === "spam" ? " moved to Spam." : " restored to Inbox."),
      );
      setPages([]);
    } catch {
      say("Unable to confirm the update. Refresh and check the record.");
    }
    await utils.contact.invalidate();
  }
  const [review, setReview] = useState<Review | undefined>();
  const [channel, setChannel] = useState<Channel | undefined>();
  const [source, setSource] = useState<keyof typeof sources>("all");
  const [status, setStatus] = useState<(typeof stages)[number] | "all">("all");
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const [pages, setPages] = useState<number[]>([]);
  const q = trpc.contact.websiteInbox.useQuery(
    {
      queue,
      owner,
      review,
      channel,
      source,
      status,
      search,
      before: pages[pages.length - 1],
    },
    { retry: false, gcTime: 0, refetchInterval: pages.length ? false : 30000 },
  );
  const rows = q.data?.rows ?? [];
  return (
    <main className="mx-auto max-w-5xl space-y-5 p-4 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Website enquiries</h1>
        <button
          className={field}
          disabled={q.isFetching}
          onClick={() => (pages.length ? setPages([]) : void q.refetch())}
        >
          {q.isFetching ? "Refreshing…" : "Refresh latest"}
        </button>
      </header>
      <EnquiryActivity />
      <nav aria-label="Moderation queue" className="flex flex-wrap gap-2">
        {(Object.keys(queues) as (keyof typeof queues)[]).map((k) => (
          <button
            key={k}
            className="rounded-xl border px-4 py-3 aria-pressed:bg-emerald-950 aria-pressed:text-white"
            aria-pressed={queue === k}
            onClick={() => {
              choose(k);
              setOwner(undefined);
              setReview(undefined);
              setPages([]);
              setStatus("all");
              say("");
            }}
          >
            {queues[k]}
          </button>
        ))}
      </nav>
      {queue === "inbox" && (
        <section className="space-y-2">
          <label className="block">
            Lead ownership{" "}
            <select
              className={field + " max-w-full"}
              value={owner ?? ""}
              onChange={(e) => {
                const value = e.target.value;
                setOwner(
                  value === "assigned" || value === "unassigned"
                    ? value
                    : Number(value) || undefined,
                );
                setPages([]);
              }}
            >
              <option value="">All owners</option>
              <option value="assigned">Assigned</option>
              <option value="unassigned">Unassigned</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} #{p.id} · {p.role} · {p.total} inbox
                </option>
              ))}
            </select>
          </label>
          <p className="text-sm">
            Owner totals include all website inbox enquiries across statuses.
          </p>
          {directory.isError ? (
            <button onClick={() => directory.refetch()}>
              Team unavailable · Retry
            </button>
          ) : directory.data && !directory.data.enabled ? (
            <p>Team access is off. New assignments are paused.</p>
          ) : directory.data && !people.length ? (
            <p>No eligible accounts. Check Roles &amp; permissions.</p>
          ) : null}
        </section>
      )}
      {notice && <p role="status">{notice}</p>}
      <p>
        Contact and consultation requests · Newest submissions first · India
        time
      </p>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(sources) as (keyof typeof sources)[]).map((k) => (
          <button
            key={k}
            aria-pressed={source === k}
            className="rounded-full border px-4 py-2 aria-pressed:bg-emerald-900 aria-pressed:text-white"
            onClick={() => {
              setSource(k);
              setPages([]);
            }}
          >
            {sources[k]}
          </button>
        ))}
      </div>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setSearch(term.trim());
          setPages([]);
        }}
      >
        <input
          type="search"
          aria-label="Search website enquiries"
          className={field + " flex-1"}
          value={term}
          maxLength={120}
          placeholder="Name, email, phone, source or campaign"
          onChange={(e) => setTerm(e.target.value)}
        />
        <select
          className={field}
          disabled={queue !== "inbox"}
          aria-label="Duplicate review"
          value={review ?? ""}
          onChange={(e) => {
            setReview((e.target.value || undefined) as Review | undefined);
            setPages([]);
          }}
        >
          <option value="">All enquiries</option>
          {Object.entries(reviewLabels).map(([value, title]) => (
            <option key={value} value={value}>
              {title}
            </option>
          ))}
        </select>
        <select
          className={field}
          aria-label="Traffic channel"
          value={channel ?? ""}
          onChange={(e) => {
            setChannel(channels.find((v) => v === e.target.value));
            setPages([]);
          }}
        >
          <option value="">All channels</option>
          {channels.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          className={field}
          value={status}
          aria-label="Lead status"
          onChange={(e) => {
            setStatus(e.target.value as typeof status);
            setPages([]);
          }}
        >
          <option value="all">All statuses</option>
          {stages.map((s) => (
            <option key={s} value={s}>
              {s.replaceAll("_", " ")}
            </option>
          ))}
        </select>
        <button className="rounded-xl bg-emerald-900 px-4 py-2 text-white">
          Search
        </button>
        <button
          type="button"
          onClick={() => {
            setPages([]);
            setStatus("all");
            setTerm("");
            setSearch("");
            setSource("all");
            setChannel(undefined);
            setOwner(undefined);
            setReview(undefined);
          }}
        >
          Clear
        </button>
      </form>
      {search && <p>Results for “{search}”</p>}
      {q.isError ? (
        <p role="alert">Enquiries unavailable. Refresh to retry.</p>
      ) : q.isLoading ? (
        <p>Loading enquiries…</p>
      ) : !rows.length ? (
        <p>No matching website enquiries.</p>
      ) : (
        rows.map((r) => (
          <article
            key={r.id}
            className="space-y-3 break-words rounded-2xl border p-5"
          >
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-950">
                {r.source === "contact" ? "Contact" : "Consultation"}
              </span>
              <strong className="capitalize">
                {r.status.replaceAll("_", " ")}
              </strong>
              <span className="ml-auto">
                {date.format(new Date(r.createdAt))}
              </span>
            </div>
            <h2 className="text-lg font-semibold">
              {r.fullName}
              {r.company && " · " + r.company}
            </h2>
            <p>
              {r.email} · {r.phone}
            </p>
            <div className="rounded-xl bg-muted p-3 text-sm">
              <strong>{r.attribution?.channel ?? "Untracked"}</strong>
              {r.attribution && (
                <dl className="mt-2 grid gap-2 sm:grid-cols-3">
                  {[
                    ["UTM source", r.attribution.source],
                    ["Medium", r.attribution.medium],
                    ["Campaign", r.attribution.campaign],
                    ["Referral domain", r.attribution.referrer],
                    ["Landing page", r.attribution.landing],
                    ["Form page", r.attribution.page],
                  ].map(([title, value]) =>
                    value ? (
                      <div key={title}>
                        <dt className="text-muted-foreground">{title}</dt>
                        <dd>{value}</dd>
                      </div>
                    ) : null,
                  )}
                </dl>
              )}
            </div>
            <p className="whitespace-pre-wrap">
              {r.preview}
              {r.preview.length >= 240 ? "…" : ""}
            </p>
            <EnquiryActivity leadId={r.id} />
            {r.moderationReason && (
              <p className="rounded-lg bg-amber-100 p-3 text-amber-950">
                {r.moderationReason}
              </p>
            )}
            {r.status === "new" && (
              <div className="flex gap-3">
                {r.moderation !== "inbox" && (
                  <button
                    className="rounded-lg bg-emerald-900 px-3 py-2 text-white"
                    disabled={save.isPending}
                    onClick={() => move(r.id, r.moderationVersion, "inbox")}
                  >
                    Restore to inbox
                  </button>
                )}
                {r.moderation !== "spam" && (
                  <button
                    className="rounded-lg border px-3 py-2 text-red-700"
                    disabled={save.isPending}
                    onClick={() => move(r.id, r.moderationVersion, "spam")}
                  >
                    Mark as spam
                  </button>
                )}
              </div>
            )}
            {r.moderation === "inbox" && (
              <>
                <LeadOwner row={r} people={people} />
                <EnquiryReview row={r} />
                <Link
                  href={"/admin/leads/" + r.id}
                  className="inline-block font-semibold underline"
                >
                  Open lead #{r.id} →
                </Link>
              </>
            )}
          </article>
        ))
      )}
      <footer className="flex justify-between">
        <button
          disabled={!pages.length}
          className="disabled:opacity-40"
          onClick={() => setPages(pages.slice(0, -1))}
        >
          ← Newer
        </button>
        <span>Page {pages.length + 1}</span>
        <button
          className="disabled:opacity-40"
          disabled={!q.data?.more}
          onClick={() => setPages([...pages, rows[rows.length - 1].id])}
        >
          Older →
        </button>
      </footer>
    </main>
  );
}
