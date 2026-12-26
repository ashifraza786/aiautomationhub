const factors = [
  [
    "Problem severity",
    25,
    "Minor inconvenience",
    "Recurring delays",
    "Critical blocker",
    "Ask how much time or revenue the problem costs.",
  ],
  [
    "Solution fit",
    25,
    "Outside scope",
    "Partial match",
    "Proven match",
    "Check the required workflow and integrations.",
  ],
  [
    "Budget readiness",
    20,
    "No funds",
    "Range discussed",
    "Funds approved",
    "Confirm the available budget and who approves it.",
  ],
  [
    "Decision-maker access",
    15,
    "No access",
    "Introduced",
    "Direct access",
    "Identify the person who can approve this project.",
  ],
  [
    "Urgency",
    15,
    "No plans",
    "This quarter",
    "Immediate",
    "Ask for a target date and the cost of delay.",
  ],
] as const;
type Values = (number | null)[];
function valid(n: number | null | undefined): n is number {
  return typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 100;
}
export function qualify(values: Values | null) {
  const missing = factors.findIndex((_, i) => !valid(values?.[i]));
  if (!values || values.length !== 5 || missing >= 0)
    return {
      label: "Unscored",
      next: factors[missing]?.[5] ?? "Check all five ratings.",
    };
  const score = factors.reduce((s, f, i) => s + f[1] * values[i]!, 0) / 100;
  const band = score >= 75 ? "Hot" : score >= 45 ? "Warm" : "Cold";
  const weakest = values.indexOf(Math.min(...values.filter(valid)));
  return {
    label: band + " · " + score + "/100",
    next:
      values[weakest]! < 50
        ? factors[weakest]![5]
        : band === "Hot"
          ? "Agree on a discovery meeting and confirm scope."
          : "Review the weakest factor. " + factors[weakest]![5],
  };
}
export function priority(values: Values | null) {
  return qualify(values).label;
}
export default function LeadQualification({
  values,
  onChange,
}: {
  values: Values;
  onChange: (v: Values) => void;
}) {
  const result = qualify(values);
  function update(i: number, n: number | null) {
    const copy = values.slice();
    copy[i] = n;
    onChange(copy);
  }
  return (
    <section className="min-w-0 rounded-2xl border p-5">
      <h2 className="text-lg font-semibold">Lead qualification</h2>
      <div
        aria-live="polite"
        className="my-4 rounded-xl bg-[#063f34] p-5 text-white"
      >
        <div className="text-xs uppercase tracking-widest">
          Priority · {values.filter(valid).length}/5 rated
        </div>
        <strong className="block my-2 text-2xl">{result.label}</strong>
        <p>{result.next}</p>
      </div>
      <p>
        Choose a suggested rating or enter 0–100. Leave unknowns blank. Warm
        starts at 45 and Hot at 75. This score guides follow-up priority, not
        conversion probability.
      </p>
      {factors.map(([label, w, low, mid, high], i) => {
        const n = values[i];
        return (
          <fieldset key={label} className="mt-5 min-w-0 border-t pt-2">
            <legend className="font-semibold">
              {label} · {w}%
            </legend>
            <div className="flex flex-wrap gap-2 my-2">
              {[low, mid, high].map((text, k) => (
                <button
                  key={text}
                  type="button"
                  aria-pressed={n === k * 50}
                  className="rounded-lg border px-2 py-2 text-xs aria-pressed:bg-[#063f34] aria-pressed:text-white"
                  onClick={() => update(i, k * 50)}
                >
                  {text} · {k * 50}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <input
                aria-label={label}
                type="number"
                min={0}
                max={100}
                step={1}
                placeholder="Unknown"
                className="w-28 rounded-lg border bg-background p-2"
                value={n ?? ""}
                onChange={(e) =>
                  update(
                    i,
                    e.target.value === "" ? null : Number(e.target.value),
                  )
                }
              />
              <span>
                {valid(n)
                  ? (n * w) / 100 + " / " + w + " pts"
                  : n == null
                    ? "Unknown"
                    : "Use a whole number from 0 to 100"}
              </span>
            </div>
          </fieldset>
        );
      })}
    </section>
  );
}
