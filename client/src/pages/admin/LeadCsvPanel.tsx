import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { columns, parseCsv, encodeCsv } from "../../../../shared/LeadCsv";
const btn = "rounded-lg border px-3 py-2 disabled:opacity-50";
function download(name: string, rows: unknown[][]) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([encodeCsv(rows)], { type: "text/csv;charset=utf-8" }),
  );
  link.download = name + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
function useExport() {
  return trpc.contact.exportCsv.useMutation({ retry: false });
}
export default function LeadCsvPanel({
  filters,
}: {
  filters: Parameters<ReturnType<typeof useExport>["mutateAsync"]>[0];
}) {
  const exp = useExport(),
    preview = trpc.contact.previewCsv.useMutation({ retry: false }),
    save = trpc.contact.importCsv.useMutation({ retry: false }),
    utils = trpc.useUtils();
  const [file, setFile] = useState<string[][]>([]),
    [mapping, map] = useState<number[]>([]),
    [status, set] = useState<string[]>([]),
    [msg, say] = useState(""),
    [busy, lock] = useState(false);
  const [header, ...rows] = file;
  const data = rows.map((row) =>
    mapping.map((i, index) =>
      index === 2 ? (row[i] ?? "").replace(/^'(?=\+)/, "") : (row[i] ?? ""),
    ),
  );
  const ready = data.filter((_, i) => status[i] === "Ready");
  async function run(fn: () => Promise<void>) {
    lock(true);
    say("");
    try {
      await fn();
    } catch (e) {
      say(
        e instanceof Error
          ? e.message
          : "Request failed. Check the inbox before retrying.",
      );
    } finally {
      lock(false);
    }
  }
  return (
    <details className="rounded-xl border p-4 text-sm">
      <summary className="cursor-pointer font-semibold">
        CSV import & filtered export · CRM edit access
      </summary>
      <fieldset disabled={busy} className="mt-4 min-w-0 space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={btn}
            onClick={() => download("lead-template", [[...columns]])}
          >
            Download template
          </button>
          <button
            type="button"
            className={btn}
            onClick={() =>
              run(async () => {
                const list = await exp.mutateAsync(filters);
                if (!list.length) return say("No matching leads.");
                const keys = Object.keys(list[0]!);
                download("filtered-leads", [
                  keys.map((k) => (k === "name" ? "fullName" : k)),
                  ...list.map((row) =>
                    keys.map((k) => row[k as keyof typeof row]),
                  ),
                ]);
                say(list.length + " leads exported.");
              })
            }
          >
            Export applied filters · up to 1,000
          </button>
        </div>
        <p>
          UTF-8 CSV with headers · 100 leads · 250 KB · 50 columns. New leads
          use Manual. No existing records are updated. Exports include contact
          details and requirements.
        </p>
        <input
          aria-label="Choose CSV"
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            set([]);
            setFile([]);
            if (f)
              void run(async () => {
                if (f.size > 250000) throw Error("File exceeds 250 KB.");
                const grid = parseCsv(
                  new TextDecoder("utf-8", { fatal: true }).decode(
                    await f.arrayBuffer(),
                  ),
                );
                map(
                  columns.map((k) =>
                    grid[0]!.findIndex(
                      (h) =>
                        h.toLowerCase().replace(/[ _-]/g, "") ===
                        k.toLowerCase(),
                    ),
                  ),
                );
                setFile(grid);
              });
          }}
        />
        {header && (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              {columns.map((key, i) => (
                <label key={key}>
                  {key}
                  {i < 4 ? " *" : ""}
                  <select
                    className="block w-full rounded border bg-background p-2"
                    value={mapping[i]}
                    onChange={(e) => {
                      map(
                        mapping.map((v, j) =>
                          i === j ? Number(e.target.value) : v,
                        ),
                      );
                      set([]);
                      say("");
                    }}
                  >
                    <option value={-1}>Unmapped</option>
                    {header.map((h, j) => (
                      <option key={j} value={j}>
                        {j + 1} · {h}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <button
              type="button"
              className={btn}
              onClick={() =>
                run(async () => {
                  set([]);
                  const selected = mapping.filter((n) => n >= 0);
                  if (
                    mapping.slice(0, 4).includes(-1) ||
                    new Set(selected).size !== selected.length
                  )
                    throw Error(
                      "Map each required field and use each column once.",
                    );
                  set(await preview.mutateAsync(data));
                })
              }
            >
              Check duplicates & preview
            </button>
            {status.length > 0 && (
              <>
                <div className="max-h-80 overflow-auto">
                  <table className="text-left">
                    <thead>
                      <tr>
                        {["Record", "Result", ...columns].map((k) => (
                          <th className="p-2" key={k}>
                            {k}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.map((row, i) => (
                        <tr key={i} className="border-t">
                          {[i + 1, status[i], ...row].map((v, j) => (
                            <td className="max-w-xs break-words p-2" key={j}>
                              {v}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button
                  type="button"
                  disabled={!ready.length}
                  className={btn + " bg-emerald-900 text-white"}
                  onClick={() =>
                    run(async () => {
                      const snapshot = status;
                      set([]);
                      const results = await save.mutateAsync(ready);
                      let i = 0;
                      set(
                        snapshot.map((s) =>
                          s === "Ready" ? results[i++]! : s,
                        ),
                      );
                      say(
                        results.filter((s) => s === "Imported").length +
                          " imported. Review skipped or failed rows above.",
                      );
                      void utils.contact.invalidate();
                    })
                  }
                >
                  Import {ready.length} ready leads
                </button>
              </>
            )}
          </>
        )}
      </fieldset>
      <p role="status">{busy ? "Working…" : msg}</p>
    </details>
  );
}
