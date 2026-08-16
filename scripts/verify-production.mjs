import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const staticRoot = join(process.cwd(), ".next", "static");
const forbidden = [
  "__SPEEDCHECK_MOCK_SCENARIO__",
  "NEXT_PUBLIC_SPEEDCHECK_E2E_MOCK",
  "http://localhost",
  "http://127.0.0.1",
];

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(directory, entry.name);
      return entry.isDirectory() ? filesUnder(path) : [path];
    }),
  );
  return nested.flat();
}

const files = await filesUnder(staticRoot);
for (const file of files.filter((path) => /\.(?:js|json|html)$/.test(path))) {
  const content = await readFile(file, "utf8");
  for (const marker of forbidden) {
    if (content.includes(marker)) {
      throw new Error(`Production client asset contains forbidden marker ${marker}: ${file}`);
    }
  }
}

console.log(`Production client asset check passed (${files.length} files scanned).`);
