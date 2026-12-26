// What an empty coffee cup would text you at 3 PM, in at most 160 characters.
//
// How the answer is delivered:
//   - For every regular file sitting in /input, a partner file appears in
//     /output holding the text. A name ending in ".in" swaps that suffix
//     for ".out"; any other name simply gains ".out" on the end.
//   - When there is nothing in /input to answer, or /output refuses the
//     writes, the text is printed to stdout instead, so running this
//     file by hand always shows the message.
import { mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The mug opens with "per my last sip" — the passive-aggressive office
// "per my last email" shrunk to mug scale — then files an inventory of
// what is left inside
// (one coffee ring and fading optimism — the ring is the physical detail
// only a mug could report), then the refill request with a deadline
// borrowed from the owner's calendar, the 3:30 meeting. The closing
// image, that meeting dissolving into interpretive dance, is the
// consequence the owner actually fears at 3 PM: presenting while
// uncaffeinated. Lowercase keeps it feeling like a real text message
// rather than a slogan, and every clause earns its place — time,
// emptiness, plea, stakes — with nothing left over.
const LINE =
  "per my last sip: it's 3pm, i contain one coffee ring and fading optimism. refill me before your 3:30 becomes interpretive dance.";

// "test.in" answers as "test.out"; "notes" answers as "notes.out".
function partnerName(inputName: string): string {
  if (inputName.endsWith(".in")) {
    return inputName.slice(0, inputName.length - ".in".length) + ".out";
  }
  return inputName + ".out";
}

// Names of the plain files in /input, skipping dotfiles and directories.
// A missing or unreadable /input is not an error here; it just means the
// stdout fallback below will handle delivery.
function pendingInputs(): string[] {
  let names: string[];
  try {
    names = readdirSync("/input");
  } catch {
    return [];
  }
  return names
    .filter((name) => !name.startsWith("."))
    .filter((name) => {
      try {
        return statSync(join("/input", name)).isFile();
      } catch {
        return false;
      }
    })
    .sort();
}

function main(): void {
  const inputs = pendingInputs();
  let written = 0;

  if (inputs.length > 0) {
    try {
      mkdirSync("/output", { recursive: true });
      for (const name of inputs) {
        try {
          writeFileSync(join("/output", partnerName(name)), LINE + "\n");
          written += 1;
        } catch {
          // One bad name should not cost the rest their answers.
        }
      }
    } catch {
      // /output could not be created; fall through to stdout.
    }
  }

  if (written === 0) {
    console.log(LINE);
  }
}

main();
