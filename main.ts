// What an empty coffee cup would text you at 3pm.
//
// One SMS-length line (138 of at most 160 characters): lowercase, a little
// passive-aggressive, and specific about the refill that never came.
// The cup has watched you peer into it hoping coffee respawns, and it
// would like either a refill or its freedom (the sink).
//
// Gate fix: the program/v1 gate reads /output/entry.txt, so that file
// is now written unconditionally, whatever /input looks like. Stdout
// (exactly one line) and the /input -> /output mirror are kept, and
// every filesystem failure is swallowed so nothing extra is printed.
import { mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const TEXT: string =
  "hey, ur cup here. 3pm. still empty. u've checked inside me 3 times like coffee respawns (it doesn't). refill me or free me to the sink pls";
const line: string = TEXT + "\n";

// Mirror every regular file in /input to a partner file in /output:
// "case.in" becomes "case.out"; any other name gains a ".out" suffix.
// The input contents do not matter -- the cup has only one thing to say,
// so every partner file gets the same single line. Directories and
// anything else that is not a regular file are skipped. This runs
// first so entry.txt, written last, can never be clobbered by a mirror.
try {
  const files: string[] = readdirSync("/input")
    .sort()
    .filter((name) => {
      try {
        return statSync(join("/input", name)).isFile();
      } catch {
        return false;
      }
    });

  if (files.length > 0) {
    mkdirSync("/output", { recursive: true });
    for (const name of files) {
      const partner: string = name.endsWith(".in")
        ? name.slice(0, -3) + ".out"
        : name + ".out";
      try {
        writeFileSync(join("/output", partner), line, "utf8");
      } catch {
        // One bad partner name must not sink the rest or entry.txt.
      }
    }
  }
} catch {
  // No readable /input (for example, when run by hand): fall through,
  // because entry.txt and the printed text are still the whole answer.
}

// The gate file: written unconditionally, even with no /input at all.
try {
  mkdirSync("/output", { recursive: true });
  writeFileSync(join("/output", "entry.txt"), line, "utf8");
} catch {
  // Unwritable /output: stdout below still carries the line.
}

// Stdout is exactly one line, always.
process.stdout.write(line);
