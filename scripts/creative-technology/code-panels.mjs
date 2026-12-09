#!/usr/bin/env node
/**
 * The code panels on /creative-technology: copied from the production source,
 * never typed.
 *
 *   node scripts/creative-technology/code-panels.mjs          # write content/creative-technology/code.ts
 *   node scripts/creative-technology/code-panels.mjs --check  # confirm code.ts still matches the source, byte for byte
 *
 * Each panel is one contiguous range of lines of one real file, at a stated
 * revision. The source file must still hash to the SHA-256 recorded below,
 * or nothing is written: a changed file is a new review, not a quiet update.
 * The only change made to the lines is mechanical and recorded: the range's
 * common leading indentation is removed. Nothing inside a line is altered.
 *
 * Where the production projects live on this machine is private and kept in
 * media-internal/code-sources.local.json (git-ignored):
 *
 *   { "roots": { "splash": "/abs/path", "sgt": "/abs/path", ... } }
 *
 * Every run also writes a private verification record to media-internal/.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = join(ROOT, "content/creative-technology/code.ts");
const SOURCES = join(ROOT, "media-internal/code-sources.local.json");
const RECORD = join(ROOT, "media-internal/code-panels-verification.json");

/**
 * The four panels. `file` is relative to its project root; `revision` pins a
 * git commit where the project is a repository. `sha256` is of the whole
 * source file at that revision. Lines are 1-based and inclusive.
 */
const SPEC = [
  {
    key: "validate",
    project: "splash-screens",
    root: "splash",
    file: "W08_IND_RIVALRIES_SPLASH/BUILD/tools/validate_w08.py",
    sha256: "1cb428bc37cc8819d88361a2412cb0fdf03bac6ff3ad1859d84d8980af870c45",
    lines: [127, 149],
    title: "validate_w08.py",
    language: "py",
    runtime: "Python 3, NumPy, Pillow",
    note:
      "Python, NumPy and Pillow. Lines 127–149, verbatim. The Week 8 acceptance check, run on every frame rendered from the delivered file: frames numbered 0 to 95, one canvas size, nothing in the protected band, and no see-through pixel above it. Any failure stops the delivery build.",
  },
  {
    key: "localize",
    project: "ticketing-suites",
    root: "sgt",
    file: "04_QA-CERTIFICATION/discovery/tooling/photoshop-runtime/localize-lib.jsx",
    sha256: "c4c441471f4660321ec83a6de05ee4a8efee3aaed72860352a5a1c04bc7cfea8",
    lines: [88, 129],
    title: "localize-lib.jsx",
    language: "js",
    runtime: "Photoshop ExtendScript",
    note:
      "Photoshop ExtendScript. Lines 88–129, verbatim. Replacing a text layer's contents resets its mixed styling, so the style runs are captured, mapped onto the Spanish text and written back. A run that straddles a translated word is refused, and the result is read back: the text and the number of runs must both survive.",
  },
  {
    key: "layout",
    project: "injury-report",
    root: "injury",
    file: "tools/psd/populate.jsx",
    revision: "305d7dcc5cefb44c4a3202cc1b4fd7d180e4242f",
    sha256: "50a494f99bd5c188b2068f26f2f2991dd5656520d7a9a22b17aebae32b03cd81",
    lines: [946, 970],
    title: "populate.jsx",
    language: "js",
    runtime: "Photoshop ExtendScript",
    note:
      "Photoshop ExtendScript. Lines 946–970, from the middle of the row layout, as they ran for the reports shown from Week 2 to Week 10; leading indentation removed. Rows are spaced on the height Photoshop actually produced, not the one asked for, and a report whose rows cannot fit stops with a named error instead of clipping.",
  },
  {
    key: "deliver",
    project: "score-graphics",
    root: "score",
    file: "ui/adapter/delivery.js",
    sha256: "d8958b83a1491c605acd6505880089b250a60a182124c7174c69f75b466ccaa6",
    lines: [109, 187],
    title: "delivery.js",
    language: "js",
    runtime: "Node.js",
    note:
      "Node.js. Lines 109–187 of the delivery step; leading indentation removed. Both formats are verified and staged before either delivered file is replaced, so a failed copy cannot leave a new 3:4 beside an old 9:16. The two final renames still run one after the other, so a crash between them could split the pair.",
  },
];

const sha256 = (data) => createHash("sha256").update(data).digest("hex");

function readSource(spec, roots) {
  const root = roots[spec.root];
  if (!root) throw new Error(`no root for "${spec.root}" in ${SOURCES}`);
  const path = join(root, spec.file);
  const bytes = spec.revision
    ? execFileSync("git", ["-C", root, "show", `${spec.revision}:${spec.file}`], { maxBuffer: 64 << 20 })
    : readFileSync(path);
  return { path, bytes };
}

function excerpt(spec, roots) {
  const { path, bytes } = readSource(spec, roots);
  const fileSha = sha256(bytes);
  if (fileSha !== spec.sha256) {
    throw new Error(`${spec.key}: ${spec.file} has changed (sha256 ${fileSha}, expected ${spec.sha256}). Review it before republishing.`);
  }
  const all = bytes.toString("utf8").split("\n");
  const [from, to] = spec.lines;
  if (to > all.length) throw new Error(`${spec.key}: lines ${from}–${to} run past the end of the file (${all.length} lines)`);
  const lines = all.slice(from - 1, to);
  if (lines.some((line) => /^\t/.test(line))) throw new Error(`${spec.key}: tab indentation, not handled`);
  const dedent = Math.min(...lines.filter((line) => line.trim()).map((line) => line.length - line.trimStart().length));
  const code = lines.map((line) => (line.trim() ? line.slice(dedent) : "")).join("\n");
  // The only transformation: every line must still be its source line, less the common indentation.
  lines.forEach((line, i) => {
    const shown = code.split("\n")[i];
    if (line.trim() ? " ".repeat(dedent) + shown !== line : shown !== "") throw new Error(`${spec.key}: line ${from + i} altered`);
  });
  return { path, fileSha, dedent, code, codeSha: sha256(code) };
}

function render(built) {
  const entries = built
    .map(({ spec, code, dedent }) => {
      const source = {
        file: spec.file.split("/").pop(),
        lines: `${spec.lines[0]}–${spec.lines[1]}`,
        ...(spec.revision ? { revision: spec.revision.slice(0, 7) } : {}),
        sha256: spec.sha256,
        dedent,
      };
      return `  ${JSON.stringify(spec.key)}: {
    key: ${JSON.stringify(spec.key)},
    title: ${JSON.stringify(spec.title)},
    language: ${JSON.stringify(spec.language)},
    origin: "excerpt",
    runtime: ${JSON.stringify(spec.runtime)},
    source: ${JSON.stringify(source)},
    note: ${JSON.stringify(spec.note)},
    code: ${JSON.stringify(code)},
  },`;
    })
    .join("\n");
  return `// Generated by scripts/creative-technology/code-panels.mjs from the production source. Do not edit:
// change the spec there and run it again. \`--check\` confirms every panel still matches its source.
import type { CodeSample } from "./types";

/** The only code shown on /creative-technology. Each is verbatim; see \`source\`. */
export const CODE = {
${entries}
} satisfies Record<string, CodeSample>;
`;
}

function main() {
  if (!existsSync(SOURCES)) {
    console.error(`Missing ${SOURCES}. It maps each project root on this machine; see the header of this script.`);
    process.exit(2);
  }
  const roots = JSON.parse(readFileSync(SOURCES, "utf8")).roots;
  const built = SPEC.map((spec) => ({ spec, ...excerpt(spec, roots) }));
  const text = render(built);
  const check = process.argv.includes("--check");
  const current = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  const matches = current === text;

  mkdirSync(dirname(RECORD), { recursive: true });
  writeFileSync(
    RECORD,
    JSON.stringify(
      {
        verifiedAt: new Date().toISOString(),
        mode: check ? "check" : "write",
        generatedFileMatches: check ? matches : true,
        panels: built.map(({ spec, path, fileSha, dedent, codeSha, code }) => ({
          key: spec.key,
          project: spec.project,
          sourcePath: path,
          revision: spec.revision ?? null,
          lines: spec.lines,
          fileSha256: fileSha,
          expectedFileSha256: spec.sha256,
          dedent,
          excerptSha256: codeSha,
          lineCount: code.split("\n").length,
        })),
      },
      null,
      2
    ) + "\n"
  );

  if (check) {
    if (!matches) {
      console.error("content/creative-technology/code.ts no longer matches its production source. Run without --check and review the diff.");
      process.exit(1);
    }
    console.log(`All ${built.length} code panels match their production source, byte for byte.`);
    return;
  }
  writeFileSync(OUT, text);
  console.log(`Wrote ${built.length} code panels to content/creative-technology/code.ts.`);
}

main();
