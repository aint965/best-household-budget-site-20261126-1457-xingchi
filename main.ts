// Hearth & Ledger — hand-in program for the household budget site
// (Node 22, standard library only).
//
// The site is plain static files in app/ next to this file: index.html
// opens in a browser on desktop and on a phone and works with no network
// request. This program copies app/ and screenshots/ into the output
// directory (MAKEFUN_OUTPUT_DIR outside the grader, /output inside it)
// and writes /output/dossier.json with buildDossier from the vendored
// make.fun library, exactly as the scorer rebuilds it. It writes the
// same bytes every run: it copies files as they are and never stamps a
// time, a random value, or anything else that changes between runs.
//
// Run it from this directory with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The repository root is the directory this file lives in.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(sourceDir, targetDir) {
  if (!existsSync(sourceDir)) return;
  mkdirSync(targetDir, { recursive: true });
  cpSync(sourceDir, targetDir, { recursive: true });
}

// Empty a directory's contents without removing the directory itself.
// The grader mounts /output, and removing a mount point throws
// "Device or resource busy", so the directory itself must stay put.
function emptyDir(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    rmSync(join(dir, entry.name), { recursive: true, force: true });
  }
}

function handIn() {
  // Start from a clean output directory so a stale file from an earlier
  // run can never leak into the submission.
  emptyDir(outputDir);
  mkdirSync(outputDir, { recursive: true });

  copyTree(join(repoRoot, 'app'), join(outputDir, 'app'));
  copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

  // The scorer's own caps (from the kit's reference/gate.json): the text
  // cap shapes the dossier's bytes; the other three refuse an entry the
  // scorer would refuse — more than 4 screenshots or one over 256 KiB,
  // more than 993 files and directories in app/, or app/ over 16 MiB.
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

handIn();
