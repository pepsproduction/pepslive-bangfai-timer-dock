import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const rootDir = process.cwd();
const outDir = path.join(rootDir, "sample_sheet");
const outFile = path.join(outDir, "PepsLive_BangFai_Timer_Template.xlsx");

const runsHeaders = [
  "RunNo",
  "RocketName",
  "Team",
  "Status",
  "Note",
  "Order",
  "Active",
  "FinalTime",
  "ElapsedMs",
  "SavedAt",
  "ResultStatus",
];

const resultHeaders = [
  "SavedAt",
  "RunNo",
  "RocketName",
  "Team",
  "FinalTime",
  "ElapsedMs",
  "Precision",
  "Status",
  "Reason",
  "LabelsJson",
  "Source",
  "UpdatedBy",
];

const runRows = [
  ["001", "ทีมตัวอย่าง A", "ทีมตัวอย่าง A", "READY", "แก้เป็นข้อมูลจริงก่อนใช้งาน", 1, true, "", "", "", ""],
  ["002", "ทีมตัวอย่าง B", "ทีมตัวอย่าง B", "READY", "", 2, true, "", "", "", ""],
  ["003", "ทีมตัวอย่าง C", "ทีมตัวอย่าง C", "READY", "", 3, true, "", "", "", ""],
  ["004", "", "", "READY", "", 4, true, "", "", "", ""],
  ["005", "", "", "READY", "", 5, true, "", "", "", ""],
];

const guideRows = [
  ["ขั้นตอนใช้งาน", "รายละเอียด"],
  ["1", "แก้ข้อมูลในชีต BangFaiRuns โดยใส่ RunNo และ RocketName/Team ให้ครบ"],
  ["2", "อัปโหลดไฟล์นี้ขึ้น Google Drive แล้วเปิดเป็น Google Sheet"],
  ["3", "ไปที่ Extensions > Apps Script แล้ววางโค้ดจากไฟล์ PepsLive_BangFai_Timer_AppsScript.gs"],
  ["4", "Deploy เป็น Web app โดยให้ Anyone with the link ใช้งานได้ แล้วคัดลอก URL ไปใส่ใน Dock > ตั้งค่า"],
  ["5", "กด ติดตั้ง/ซ่อม Sheet ใน Dock หนึ่งครั้ง จากนั้นกด โหลดรายชื่อบั้งไฟ"],
  ["6", "เมื่อกด บันทึกเวลา หรือ บั้งไฟถัดไป Dock จะบันทึกผลลง BangFaiResults และอัปเดต BangFaiRuns"],
];

function styleHeader(range) {
  range.format.fill = { color: "#FF7E27" };
  range.format.font = { bold: true, color: "#FFFFFF" };
  range.format.borders = { preset: "all", style: "thin", color: "#D9D9D9" };
}

function styleBody(range) {
  range.format.borders = { preset: "all", style: "thin", color: "#D9D9D9" };
  range.format.wrapText = true;
}

const workbook = Workbook.create();

const runs = workbook.worksheets.add("BangFaiRuns");
runs.showGridLines = false;
runs.getRange("A1:K1").values = [runsHeaders];
runs.getRange("A2:K6").values = runRows;
styleHeader(runs.getRange("A1:K1"));
styleBody(runs.getRange("A2:K200"));
runs.getRange("A1:K200").format.font = { name: "Aptos", size: 11 };
runs.getRange("A:A").format.columnWidthPx = 90;
runs.getRange("B:C").format.columnWidthPx = 190;
runs.getRange("D:D").format.columnWidthPx = 95;
runs.getRange("E:E").format.columnWidthPx = 240;
runs.getRange("F:G").format.columnWidthPx = 80;
runs.getRange("H:K").format.columnWidthPx = 120;
runs.getRange("D2:D500").dataValidation = { rule: { type: "list", values: ["READY", "ARM", "LAUNCH", "RUNNING", "STOPPED", "LOCKED", "RESET"] } };
runs.getRange("G2:G500").dataValidation = { rule: { type: "list", values: ["TRUE", "FALSE"] } };
runs.freezePanes.freezeRows(1);

const results = workbook.worksheets.add("BangFaiResults");
results.showGridLines = false;
results.getRange("A1:L1").values = [resultHeaders];
results.getRange("A2:L2").values = [["", "", "", "", "", "", "", "", "", "", "", ""]];
styleHeader(results.getRange("A1:L1"));
styleBody(results.getRange("A2:L200"));
results.getRange("A1:L200").format.font = { name: "Aptos", size: 11 };
results.getRange("A:A").format.columnWidthPx = 165;
results.getRange("B:D").format.columnWidthPx = 145;
results.getRange("E:H").format.columnWidthPx = 110;
results.getRange("I:L").format.columnWidthPx = 160;
results.freezePanes.freezeRows(1);

const guide = workbook.worksheets.add("คู่มือ");
guide.showGridLines = false;
guide.getRange("A1:B1").values = [guideRows[0]];
guide.getRange(`A2:B${guideRows.length}`).values = guideRows.slice(1);
styleHeader(guide.getRange("A1:B1"));
styleBody(guide.getRange(`A2:B${guideRows.length}`));
guide.getRange("A:A").format.columnWidthPx = 120;
guide.getRange("B:B").format.columnWidthPx = 720;
guide.getRange(`A1:B${guideRows.length}`).format.font = { name: "Aptos", size: 11 };
guide.freezePanes.freezeRows(1);

await fs.mkdir(outDir, { recursive: true });

const overview = await workbook.inspect({
  kind: "workbook,sheet,table",
  maxChars: 4000,
  tableMaxRows: 8,
  tableMaxCols: 12,
});
console.log(overview.ndjson);

await workbook.render({ sheetName: "BangFaiRuns", range: "A1:K10", scale: 1 });
await workbook.render({ sheetName: "BangFaiResults", range: "A1:L8", scale: 1 });
await workbook.render({ sheetName: "คู่มือ", range: "A1:B8", scale: 1 });

const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outFile);
console.log(outFile);
