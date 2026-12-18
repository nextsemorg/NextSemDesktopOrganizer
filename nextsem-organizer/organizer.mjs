import fs from "node:fs";
import path from "node:path";

/**
 * NextSem Study & PDF Auto-Sorting Rules
 * Automatically classifies loose files into clean NextSem desktop study folders.
 */
export const NEXTSEM_SORT_RULES = [
  {
    id: "bca-notes-pyq",
    folder: "NextSem-Study/IGNOU-BCA-Theory",
    label: "IGNOU BCA Notes & PYQs",
    match: (name) =>
      /(bcs|mcs|mcsl|bcsl|begla|bevae|ignou|bca)/i.test(name) &&
      /\.(pdf|docx?|md|txt)$/i.test(name),
  },
  {
    id: "accountancy-worksheets",
    folder: "NextSem-Study/Accountancy-TS-Grewal",
    label: "TS Grewal Accountancy & Worksheets",
    match: (name) =>
      /(grewal|account|journal|ledger|rectification|worksheet|ncert)/i.test(name) &&
      /\.(pdf|xlsx?|csv|html|docx?)$/i.test(name),
  },
  {
    id: "pdf-library",
    folder: "NextSem-Study/PDF-Library",
    label: "General Study PDFs",
    match: (name) => /\.pdf$/i.test(name),
  },
  {
    id: "code-projects",
    folder: "NextSem-Study/Coding-Labs",
    label: "HTML / CSS / JS / C++ Code",
    match: (name) => /\.(html|css|js|ts|tsx|py|cpp|c|cs|json)$/i.test(name),
  },
  {
    id: "media-assets",
    folder: "NextSem-Study/Screenshots-Media",
    label: "Screenshots, Images & Reels",
    match: (name) => /\.(png|jpe?g|webp|gif|mp4|m4a|mp3|wav)$/i.test(name),
  },
  {
    id: "archives-installers",
    folder: "NextSem-Study/Archives-Installers",
    label: "ZIPs & Windows Installers",
    match: (name) => /\.(zip|rar|7z|exe|msi)$/i.test(name),
  },
];

export function classifyFile(fileName) {
  for (const rule of NEXTSEM_SORT_RULES) {
    if (rule.match(fileName)) {
      return { ruleId: rule.id, folder: rule.folder, label: rule.label };
    }
  }
  return { ruleId: "other", folder: "NextSem-Study/Misc-Files", label: "Other Files" };
}

export function scanAndOrganize(targetDir, { dryRun = true } = {}) {
  if (!fs.existsSync(targetDir)) {
    throw new Error(`Directory not found: ${targetDir}`);
  }

  const entries = fs.readdirSync(targetDir, { withFileTypes: true });
  const plan = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (entry.name.startsWith(".")) continue;

    const target = classifyFile(entry.name);
    const srcPath = path.join(targetDir, entry.name);
    const destDir = path.join(targetDir, target.folder);
    const destPath = path.join(destDir, entry.name);

    plan.push({
      file: entry.name,
      category: target.label,
      destinationFolder: target.folder,
      moved: !dryRun,
    });

    if (!dryRun) {
      fs.mkdirSync(destDir, { recursive: true });
      if (!fs.existsSync(destPath)) {
        fs.renameSync(srcPath, destPath);
      }
    }
  }

  return plan;
}

// CLI execution
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
if (isMain) {
  const dryRun = process.argv.includes("--dry-run");
  const dirArg = process.argv.find((a) => !a.startsWith("-") && a !== process.argv[0] && a !== process.argv[1]);
  const targetDir = dirArg || path.join(process.env.USERPROFILE || process.cwd(), "Desktop");
  const plan = scanAndOrganize(targetDir, { dryRun });
  console.log(JSON.stringify({ targetDir, dryRun, count: plan.length, plan }, null, 2));
}
