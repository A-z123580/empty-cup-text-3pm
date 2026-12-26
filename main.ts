// What an empty coffee cup would text you at 3pm.
//
// One SMS-length line (at most 160 characters): lowercase, a little
// passive-aggressive, and specific about the refill that never came.
// The cup has watched you peer into it hoping coffee respawns, and it
// would like either a refill or its freedom (the sink).
import { mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const TEXT: string =
  "hey, ur cup here. 3pm. still empty. u've checked inside me 3 times like coffee respawns (it doesn't). refill me or free me to the sink pls";
const line: string = TEXT + "\n";

// Mirror every regular file in /input to a partner file in /output:
// "case.in" becomes "case.out"; any other name gains a ".out" suffix.
// The input contents do not matter -- the cup has only one thing to say,
// so every partner file gets the same single line. Directories and
// anything else that is not a regular file are skipped.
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
      writeFileSync(join("/output", partner), line, "utf8");
    }
  }
} catch {
  // No readable /input (for example, when run by hand): fall through,
  // because the text printed below is still the whole answer.
}

// Stdout is exactly one line, always.
process.stdout.write(line);
