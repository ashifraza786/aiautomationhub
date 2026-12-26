export const columns = [
  "fullName",
  "email",
  "phone",
  "requirements",
  "company",
  "industry",
] as const;
export function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [],
    s = "",
    quoted = false,
    closed = false;
  const fail = () => {
    throw Error("Invalid CSV at record " + (rows.length + 1));
  };
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i <= text.length; i++) {
    const c = text[i] ?? "\n";
    if (quoted) {
      if (c !== '"') s += c;
      else if (text[i + 1] === '"') {
        s += '"';
        i++;
      } else {
        quoted = false;
        closed = true;
      }
    } else if (c === "," || c === "\n" || c === "\r") {
      row.push(s.trim());
      s = "";
      closed = false;
      if (row.length > 50) fail();
      if (c !== ",") {
        if (row.length > 1 || row[0]) {
          if (rows.length && row.length !== rows[0]!.length) fail();
          rows.push(row);
        }
        row = [];
        if (c === "\r" && text[i + 1] === "\n") i++;
      }
    } else if (closed) fail();
    else if (c === '"') {
      if (s) fail();
      quoted = true;
    } else s += c;
  }
  if (quoted || text.includes("\0")) fail();
  if (rows.length < 2 || rows.length > 101)
    throw Error("Use a header and 1–100 records.");
  return rows;
}
export function encodeCsv(rows: unknown[][]) {
  return (
    "\uFEFF" +
    rows
      .map((row) =>
        row
          .map((v) => {
            let s = String(v ?? "");
            if (/^\s*[=+@\-＝＋＠－]/u.test(s) || /^[\t\r\n]/.test(s))
              s = "'" + s;
            return '"' + s.replaceAll('"', '""') + '"';
          })
          .join(","),
      )
      .join("\r\n")
  );
}
