import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export function writeEnvValue(name, value) {
  const file = join(process.cwd(), ".env");
  const current = existsSync(file) ? readFileSync(file, "utf8") : "PORT=4173\n";
  const lines = current.split(/\r?\n/).filter((line, index, all) => line || index < all.length - 1);
  let found = false;
  const next = lines.map((line) => {
    if (line.startsWith(`${name}=`)) {
      found = true;
      return `${name}=${value}`;
    }
    return line;
  });
  if (!found) next.push(`${name}=${value}`);
  writeFileSync(file, `${next.filter(Boolean).join("\n")}\n`, "utf8");
}
