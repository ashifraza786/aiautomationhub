
import fs from "node:fs";
import path from "node:path";

const publicDir = path.resolve("client/public");

const dataFile = path.resolve(
  "client/src/data/projectData.ts"
);

if (!fs.existsSync(dataFile)) {
  console.error("ERROR: projectData.ts not found");
  process.exit(1);
}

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
let valid = 0;
let totalBytes = 0;

console.log("\n================================");
console.log(" AI AUTOMATION HUB - MEDIA AUDIT");
console.log("================================\n");

for (const mediaPath of mediaPaths) {
  const filePath = path.join(
    publicDir,
    mediaPath.replace(/^\/+/, "")
  );

  if (
    !fs.existsSync(filePath) ||
    !fs.statSync(filePath).isFile()
  ) {
    console.log(`[MISSING] ${mediaPath}`);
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
      `[HEAVY] ${mediaPath} - ${sizeMB.toFixed(2)} MB`
    );
  } else {
    valid++;
    console.log(
      `[OK] ${mediaPath} - ${sizeMB.toFixed(2)} MB`
    );
  }
}

console.log("\n================================");
console.log(" AUDIT SUMMARY");
console.log("================================");

console.log(`Total references : ${mediaPaths.length}`);
console.log(`Optimized files  : ${valid}`);
console.log(`Heavy files      : ${heavy}`);
console.log(`Missing files    : ${missing}`);
console.log(
  `Total media size : ${(totalBytes / 1024 / 1024).toFixed(2)} MB`
);

if (missing > 0 || mediaPaths.length === 0) {
  console.log("\nRESULT: AUDIT FAILED");
  process.exitCode = 1;
} else if (heavy > 0) {
  console.log("\nRESULT: OPTIMIZATION REQUIRED");
} else {
  console.log("\nRESULT: AUDIT PASSED");
}
