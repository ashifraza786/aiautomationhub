
import fs from "node:fs";
import path from "node:path";

const publicDir = path.resolve("client/public");

const dataFile = path.resolve(
  "client/src/data/projectData.ts"
);

const source = fs.readFileSync(dataFile, "utf8");

const mediaPaths = [
  ...new Set(
    [...source.matchAll(
      /["'](\/(?:projects|images)\/[^"'\r\n]+)["']/g
    )].map((match) => match[1])
  ),
];

let missing = 0;
let heavy = 0;
let totalBytes = 0;

console.log("\nPORTFOLIO MEDIA AUDIT\n");

for (const mediaPath of mediaPaths) {
  const filePath = path.join(
    publicDir,
    mediaPath.replace(/^\/+/, "")
  );

  if (!fs.existsSync(filePath)) {
    console.log(`MISSING: ${mediaPath}`);
    missing++;
    continue;
  }

  const size = fs.statSync(filePath).size;
  totalBytes += size;

  const sizeMB = size / 1024 / 1024;
  const isVideo = /\.(mp4|webm)$/i.test(mediaPath);

  const isHeavy = isVideo
    ? sizeMB > 25
    : size > 500 * 1024;

  if (isHeavy) {
    heavy++;

    console.log(
      `HEAVY: ${mediaPath} — ${sizeMB.toFixed(2)} MB`
    );
  } else {
    console.log(
      `OK: ${mediaPath} — ${sizeMB.toFixed(2)} MB`
    );
  }
}

console.log("\nAUDIT SUMMARY");
console.log("--------------------------");
console.log(`Media references: ${mediaPaths.length}`);
console.log(`Missing files: ${missing}`);
console.log(`Heavy files: ${heavy}`);
console.log(
  `Total size: ${(totalBytes / 1024 / 1024).toFixed(2)} MB`
);

if (missing > 0) {
  process.exitCode = 1;
}
