---
name: dev-digest
description: Scan Desktop programming projects, incrementally track changes since the last digest, update project timelines, generate chronological devlog posts in 05-knowledge/devlog/, and rebuild the Pharaoh-styled static blog in docs/.
---

# /dev-digest — Chronological Project Digest & Blog Builder

## Purpose
Keep an incremental, chronological chronicle of the user's programming growth and project work across `C:\Users\Konstantin\Desktop` without embedding COG inside other repositories.

## State File
Read and update `04-projects/.digest-state.json`:
- `scanRoot`: root directory to scan (default `C:\Users\Konstantin\Desktop`).
- `exclude`: folders to skip (non-programming folders, `cog`, etc.).
- `projects`: map of `<folderName>` -> `{ lastScannedDate, lastCommitHash, slug, title }`.

## Execution Steps
1. **Load State:** Read `04-projects/.digest-state.json`.
2. **Scan Projects:** For each programming folder in `scanRoot` (skipping `exclude`):
   - If `.git` exists, inspect commits newer than `lastCommitHash` (or `lastScannedDate`) via `git log --format="%h|%ad|%s" --date=short`.
   - If no `.git`, check file modification dates newer than `lastScannedDate`.
   - Inspect `package.json`, `requirements.txt`, `go.mod`, or `README.md` only when new projects appear or stack changes.
3. **Update Project Timelines:** Append new chronological entries to `04-projects/<slug>/timeline.md` (create if missing).
4. **Generate Devlog Post(s):**
   - If there is meaningful new activity, create one or more Markdown posts in `05-knowledge/devlog/YYYY-MM-DD-<slug>.md` with YAML frontmatter:
     ```yaml
     ---
     title: "Human-readable milestone title in Ukrainian"
     date: YYYY-MM-DD
     period: "YYYY-MM-DD .. YYYY-MM-DD"
     projects: [project-slug]
     stack: [Tech1, Tech2]
     summary: "1-2 sentence summary for the blog card"
     era: "Етап ..."
     ---
     ```
   - Write in clear, engaging Ukrainian storytelling: what was built, why, what challenges/skills were learned, plus a short technical summary block.
   - Never fabricate commits, files, or dates.
5. **Save State:** Update `04-projects/.digest-state.json` with the latest `lastScannedDate` and `lastCommitHash`.
6. **Rebuild Blog:** Run `node blog/build.js` to regenerate `docs/` so the Pharaoh-styled static blog is immediately up to date.
