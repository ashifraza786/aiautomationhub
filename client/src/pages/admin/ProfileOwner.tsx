import { trpc } from "@/lib/trpc";
import LeadOwner from "./LeadOwner";
export default function ProfileOwner({ id }: { id: number }) {
  const directory = trpc.contact.enquiryOwners.useQuery(undefined, {
    retry: false,
  });
  const history = trpc.contact.ownershipHistory.useQuery(id, {
    retry: false,
    gcTime: 0,
  });
  if (history.isError || directory.isError)
    return (
      <button
        type="button"
        onClick={() => {
          void history.refetch();
          void directory.refetch();
        }}
      >
        Retry lead ownership
      </button>
    );
  if (!history.data || !directory.data) return <p>Loading owner…</p>;
  const latest = history.data[0];
  return (
    <section className="space-y-2">
      <h2 className="font-semibold">Lead owner</h2>
      {!directory.data.enabled ? (
        <p>Enable team access to assign new owners.</p>
      ) : !directory.data.people.length ? (
        <p>No eligible team members.</p>
      ) : null}
      <LeadOwner
        row={{
          id,
          ownerId: latest?.ownerId ?? null,
          ownerName: latest?.ownerName ?? null,
          ownerVersion: latest?.version ?? null,
        }}
        people={directory.data.people}
      />
    </section>
  );
}
