import {
  siteStates,
  teamSizes,
  type CompanyBrief,
} from "../../../../shared/companyBrief";
const field =
  "mt-1 block w-full rounded-lg border bg-background p-3 text-foreground";
export default function CompanyBriefFields({
  value,
  patch,
  today,
  company,
}: {
  value: CompanyBrief;
  patch: (p: Partial<CompanyBrief>) => void;
  today: string;
  company: string;
}) {
  return (
    <section className="space-y-4 rounded-xl border p-4">
      <h3 className="text-lg font-semibold">
        {company || "Company"} · Business profile
      </h3>
      <p>
        Company name and industry come from the lead profile. Record estimates
        as such and cite sources in Evidence below.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          Custom categories
          <input
            className={field}
            maxLength={400}
            value={value.categories ?? ""}
            placeholder="Enterprise, Repeat buyer"
            onChange={(e) => {
              const v = e.currentTarget.value;
              const tags = v
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean);
              e.currentTarget.setCustomValidity(
                tags.length > 8 || tags.some((t) => t.length > 48)
                  ? "Use up to 8 categories of 48 characters each."
                  : "",
              );
              patch({ categories: v });
            }}
          />
          <small>
            Separate with commas. Up to 8 labels, 48 characters each.
          </small>
        </label>
        <label>
          Employees
          <select
            className={field}
            value={value.size}
            onChange={(e) =>
              patch({ size: e.target.value as CompanyBrief["size"] })
            }
          >
            {teamSizes.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Business model
          <select
            className={field}
            value={value.model}
            onChange={(e) =>
              patch({ model: e.target.value as CompanyBrief["model"] })
            }
          >
            {["Unknown", "B2B", "B2C", "Both", "Other"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          City or market
          <input
            className={field}
            maxLength={160}
            value={value.location}
            onChange={(e) => patch({ location: e.target.value })}
          />
        </label>
        <label>
          Current tools and systems
          <input
            className={field}
            maxLength={500}
            value={value.tools}
            onChange={(e) => patch({ tools: e.target.value })}
          />
        </label>
      </div>
      <label className="block">
        Products, customers and operations
        <textarea
          rows={3}
          maxLength={2000}
          className={field}
          value={value.summary}
          onChange={(e) => patch({ summary: e.target.value })}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          Manual website review
          <select
            className={field}
            value={value.siteState}
            onChange={(e) =>
              patch({
                siteState: e.target.value as CompanyBrief["siteState"],
                reviewedOn: "",
              })
            }
          >
            {siteStates.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Checked on (IST)
          <input
            type="date"
            disabled={value.siteState === "Not reviewed"}
            required={value.siteState !== "Not reviewed"}
            max={today}
            className={field}
            value={value.reviewedOn}
            onChange={(e) => patch({ reviewedOn: e.target.value })}
          />
        </label>
      </div>
      <label className="block">
        Website observations
        <textarea
          className={field}
          rows={3}
          required={value.siteState === "Reviewed"}
          maxLength={2000}
          placeholder="Describe the enquiry journey, missing information and manual steps."
          value={value.siteNotes}
          onChange={(e) => patch({ siteNotes: e.target.value })}
        />
      </label>
      <label className="block">
        Internal notes and open questions
        <textarea
          className={field}
          rows={3}
          maxLength={3000}
          value={value.notes}
          onChange={(e) => patch({ notes: e.target.value })}
        />
      </label>
    </section>
  );
}
