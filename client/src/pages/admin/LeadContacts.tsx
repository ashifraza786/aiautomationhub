import {
  channels,
  newPerson,
  type LeadPerson,
} from "../../../../shared/LeadContacts.ts";
const input =
  "mt-1 block w-full rounded-lg border bg-background p-3 text-foreground";
const button = "rounded-lg border px-3 py-2 text-sm disabled:opacity-50";
export default function LeadContacts({
  people,
  update,
}: {
  people: LeadPerson[];
  update: (value: LeadPerson[]) => void;
}) {
  return (
    <section className="space-y-4">
      <h3 className="font-semibold">
        Decision-maker & contacts · {people.length}/12
      </h3>
      <p className="text-sm">
        The first person is the primary decision-maker for new drafts. Review
        any existing draft after switching. Preferences are recorded here only.
        No messages are sent.
      </p>
      {people.map((p, i) => {
        function patch(change: Partial<LeadPerson>) {
          update(
            people.map((item, j) => (i === j ? { ...item, ...change } : item)),
          );
        }
        const others = people.filter((_, j) => j !== i);
        return (
          <fieldset key={i} className="rounded-xl border p-4 space-y-4">
            <legend className="px-2 font-medium">
              {i === 0 ? "Primary decision-maker" : "Contact " + (i + 1)}
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["name", "Full name", 200, "text"],
                  ["role", "Designation", 200, "text"],
                  ["email", "Work email", 254, "email"],
                  ["phone", "Phone", 32, "tel"],
                ] as const
              ).map(([key, label, max, type]) => (
                <label key={key}>
                  {label}
                  <input
                    autoComplete="off"
                    className={input}
                    type={type}
                    maxLength={max}
                    value={p[key]}
                    onChange={(e) => patch({ [key]: e.target.value })}
                  />
                </label>
              ))}
              <label>
                Contact preference
                <select
                  className={input}
                  value={p.channel}
                  onChange={(e) =>
                    patch({ channel: e.target.value as LeadPerson["channel"] })
                  }
                >
                  {channels.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Internal notes
                <textarea
                  className={input}
                  maxLength={800}
                  value={p.notes}
                  onChange={(e) => patch({ notes: e.target.value })}
                />
              </label>
            </div>
            {p.channel === "Do not contact" && (
              <p className="font-semibold text-red-600">
                Do not contact this person.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {i > 0 && (
                <button
                  className={button}
                  type="button"
                  onClick={() => update([p, ...others])}
                >
                  Make primary
                </button>
              )}
              <button
                className={button}
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      "Remove this contact? " +
                        (!i && others.length
                          ? "The next person becomes primary."
                          : ""),
                    )
                  )
                    update(others);
                }}
              >
                Remove
              </button>
            </div>
          </fieldset>
        );
      })}
      <button
        type="button"
        className={button}
        disabled={people.length >= 12}
        onClick={() => update([...people, newPerson()])}
      >
        + Add contact
      </button>
    </section>
  );
}
