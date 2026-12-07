// Starts Vitest from the project folder with a correctly cased drive letter.
//
// On Windows, Git Bash and some editors open the project as "e:\..." while Node resolves
// files as "E:\...". Vitest then loads itself twice and every test file fails with
// "Vitest failed to find the runner". Running it from the uppercase path avoids that.
// On macOS and Linux this changes nothing.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const upperDrive = (p) => p.replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const cwd = upperDrive(process.cwd());
const vitest = upperDrive(createRequire(import.meta.url).resolve("vitest/package.json").replace(/package\.json$/, "vitest.mjs"));

const { status } = spawnSync(process.execPath, [vitest, ...process.argv.slice(2)], { cwd, stdio: "inherit" });
process.exit(status ?? 1);
