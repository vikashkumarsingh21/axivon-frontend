import { lstatSync, existsSync, realpathSync, readFileSync, readdirSync, unlinkSync } from "node:fs";
import { resolve, join } from "node:path";

// Remove only generated copies. Never follow links or change public/ originals.
const root = realpathSync(process.cwd());
const assets = resolve(root, ".open-next", "assets");
const rules = readFileSync(join(assets, ".assetsignore"), "utf8").split(/\r?\n/);
for (const folder of ["contracts", "test-contracts"]) {
  if (!rules.includes("/uploads/" + folder + "/**")) throw new Error("Missing private asset exclusion");
  const dir = join(assets, "uploads", folder);
  if (!existsSync(dir)) continue;
  if (dir !== realpathSync(dir)) throw new Error("Unexpected asset path");
  for (const file of readdirSync(dir)) {
    const output = join(dir, file);
    const source = join(root, "public", "uploads", folder, file);
    if (!lstatSync(output).isFile() || !existsSync(source) || !readFileSync(source).equals(readFileSync(output))) {
      throw new Error("Unexpected private asset. Refusing to package.");
    }
    unlinkSync(output);
  }
  if (readdirSync(dir).length) throw new Error("Private upload left in the release.");
}
console.log("Private contract asset checks passed.");
