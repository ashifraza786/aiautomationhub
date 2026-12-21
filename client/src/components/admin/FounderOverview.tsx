import * as React from "react";

const stages = [
  "New",
  "Contacted",
  "Discovery",
  "Proposal",
  "Negotiation",
] as const;

type Stage = (typeof stages)[number];

export type Opportunity = {
  stage: Stage;
  valuePaise: number | null;
  nextDue: string | null;
};

export function summarize(rows: readonly Opportunity[], today: string) {
  let total = 0;
  let unknown = 0;
  let overdue = 0;
  let due = 0;

  for (const { valuePaise, nextDue } of rows) {
    if (valuePaise === null) {
      unknown++;
    } else {
      if (
        valuePaise < 0 ||
        !Number.isSafeInteger(valuePaise) ||
        !Number.isSafeInteger(total + valuePaise)
      ) {
        throw new RangeError("Invalid pipeline amount");
      }

      total += valuePaise;
    }

    if (nextDue && nextDue < today) {
      overdue++;
    }

    if (nextDue === today) {
      due++;
    }
  }

  return {
    total,
    unknown,
    overdue,
    due,
  };
}

type Props = {
  rows: readonly Opportunity[];
  today: string;
  onStage: (stage: Stage) => void;
};

export default function FounderOverview({ rows, today, onStage }: Props) {
  const { total, unknown, overdue, due } = summarize(rows, today);

  const money = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  });

  const grid: React.CSSProperties = {
    display: "grid",
    gap: 12,
    gridTemplateColumns: "repeat(auto-fit, minmax(155px, 1fr))",
  };

  const cards = [
    ["Active opportunities", rows.length],

    [
      "Known pipeline",
      rows.length && unknown === rows.length
        ? "Unknown"
        : money.format(total / 100),
    ],

    ["Due today", due],

    ["Overdue", overdue],
  ] as const;

  return (
    <section aria-label="Founder overview">
      <h2>Business overview</h2>

      <dl style={grid}>
        {cards.map(([label, value]) => (
          <div
            key={label}
            style={{
              padding: 16,
              border: "1px solid #ddd",
              borderRadius: 12,
            }}
          >
            <dt>{label}</dt>

            <dd
              style={{
                margin: "8px 0 0",
                fontSize: 22,
                fontWeight: 650,
              }}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>

      {unknown > 0 && <p>Missing estimates: {unknown}</p>}

      <h3>Sales pipeline</h3>

      {rows.length === 0 ? (
        <p>No open opportunities yet.</p>
      ) : (
        stages.map((stage) => {
          const count = rows.filter((row) => row.stage === stage).length;

          return (
            <button
              key={stage}
              type="button"
              disabled={!count}
              onClick={() => onStage(stage)}
              style={{
                display: "flex",
                alignItems: "center",
                width: "100%",
                gap: 12,
                padding: 12,
              }}
            >
              {stage}

              <progress
                aria-label={stage}
                value={count}
                max={rows.length}
                style={{
                  flex: 1,
                  accentColor: "#ed591d",
                }}
              />

              {count}
            </button>
          );
        })
      )}
    </section>
  );
}
