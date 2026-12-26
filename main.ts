// empty-cup-text-3pm
// The text an empty desk mug would send its owner at 3pm.
// One line, under 160 characters, begging for a refill or release to the sink.

import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The message itself, verbatim. Lowercase, a little desperate, very 3pm.
const TEXT: string =
  "hey, ur cup here. 3pm. still empty. u've checked inside me 3 times like coffee respawns (it doesn't). refill me or free me to the sink pls";

// Run a side effect and swallow any error: a missing /output or /input
// directory must never stop the cup from sending its text.
function quietly(fn: () => void): void {
  try {
    fn();
  } catch {
    // Intentionally ignored.
  }
}

// Mirror every regular file under /input to /output/<relative path>.out,
// preserving the exact bytes. Directories are walked recursively; anything
// unreadable is skipped quietly.
function mirrorInputs(inputDir: string, outputDir: string, prefix: string): void {
  let names: string[] = [];
  quietly(() => {
    names = readdirSync(join(inputDir, prefix)).sort();
  });
  for (const name of names) {
    const rel: string = prefix ? join(prefix, name) : name;
    quietly(() => {
      const info = statSync(join(inputDir, rel));
      if (info.isDirectory()) {
        mirrorInputs(inputDir, outputDir, rel);
      } else if (info.isFile()) {
        const bytes: Buffer = readFileSync(join(inputDir, rel));
        const dest: string = join(outputDir, `${rel}.out`);
        mkdirSync(dirname(dest), { recursive: true });
        writeFileSync(dest, bytes);
      }
    });
  }
}

// Unconditionally write the entry file, creating /output if needed.
// Errors are swallowed so stdout always happens.
function writeEntry(): void {
  quietly(() => {
    mkdirSync("/output", { recursive: true });
    writeFileSync("/output/entry.txt", `${TEXT}\n`);
  });
}

function main(): void {
  writeEntry();

  // Mirror any provided inputs alongside the entry file.
  quietly(() => mirrorInputs("/input", "/output", ""));

  // Write once more so nothing in the mirror step can leave entry.txt
  // holding anything other than the cup's text.
  writeEntry();

  // The same single line on stdout.
  console.log(TEXT);
}

main();
