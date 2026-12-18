import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { classifyFile, scanAndOrganize } from "./organizer.mjs";

test("classifies IGNOU BCA, TS Grewal Accountancy, and general PDFs", () => {
  assert.equal(classifyFile("BCS-011_Block1_Notes.pdf").folder, "NextSem-Study/IGNOU-BCA-Theory");
  assert.equal(classifyFile("TS_Grewal_Rectification_Worksheet.pdf").folder, "NextSem-Study/Accountancy-TS-Grewal");
  assert.equal(classifyFile("Random_Book.pdf").folder, "NextSem-Study/PDF-Library");
  assert.equal(classifyFile("lesson1.html").folder, "NextSem-Study/Coding-Labs");
});

test("scanAndOrganize dry-run previews without moving files, then moves on live run", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nextsem-org-"));
  fs.writeFileSync(path.join(tmp, "BCS-111_Unit1.pdf"), "pdf");
  fs.writeFileSync(path.join(tmp, "Journal_Worksheet.pdf"), "pdf");

  const dry = scanAndOrganize(tmp, { dryRun: true });
  assert.equal(dry.length, 2);
  assert.equal(fs.existsSync(path.join(tmp, "BCS-111_Unit1.pdf")), true);

  const live = scanAndOrganize(tmp, { dryRun: false });
  assert.equal(live.length, 2);
  assert.equal(fs.existsSync(path.join(tmp, "NextSem-Study/IGNOU-BCA-Theory/BCS-111_Unit1.pdf")), true);
  assert.equal(fs.existsSync(path.join(tmp, "NextSem-Study/Accountancy-TS-Grewal/Journal_Worksheet.pdf")), true);

  fs.rmSync(tmp, { recursive: true, force: true });
});
