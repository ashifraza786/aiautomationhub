export const categories = [
  "Software",
  "Hosting",
  "Contractors",
  "Marketing",
  "Office",
  "Travel",
  "Other",
] as const;
export function dueOn(month: string, start: string) {
  const [year, m] = month.split("-").map(Number);
  return (
    month +
    "-" +
    String(
      Math.min(
        Number(start.slice(-2)),
        new Date(Date.UTC(year, m, 0)).getUTCDate(),
      ),
    ).padStart(2, "0")
  );
}
