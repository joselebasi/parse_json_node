const fs = require("fs");

const INPUT_FILE = "info.ndjson";
const OUTPUT_FILE = "output_total_ide.csv";

function escapeCsv(value) {
  if (value === null || value === undefined) return "";
  const str = String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

try {
  const lines = fs
    .readFileSync(INPUT_FILE, "utf8")
    .split("\n")
    .filter(line => line.trim());

  const rows = [];

  for (const [index, rawLine] of lines.entries()) {
    const lineNumber = index + 1;
    const line = rawLine.trim();
    if (!line) continue;

    let record;
    try {
      record = JSON.parse(line);
    } catch (err) {
      console.error(`Error parsing JSON on line ${lineNumber}: ${err.message}`);
      console.error(`Line ${lineNumber} content: ${line.slice(0, 240)}`);
      throw err;
    }

    const {
      user_id,
      user_login,
      user_initiated_interaction_count,
      code_generation_activity_count
    } = record;

    const totalsByIde = record.totals_by_ide || [];

    if (totalsByIde.length === 0) {
      rows.push({
        user_id,
        user_login,
        user_initiated_interaction_count,
        code_generation_activity_count,
        ide: "",
        ide_user_initiated_interaction_count: "",
        ide_code_generation_activity_count: "",
        ide_code_acceptance_activity_count: "",
        plugin: "",
        plugin_version: "",
        ide_version: ""
      });
      continue;
    }

    for (const ideInfo of totalsByIde) {
      rows.push({
        user_id,
        user_login,
        user_initiated_interaction_count,
        code_generation_activity_count,

        ide: ideInfo.ide ?? "",
        ide_user_initiated_interaction_count:
          ideInfo.user_initiated_interaction_count ?? "",
        ide_code_generation_activity_count:
          ideInfo.code_generation_activity_count ?? "",
        ide_code_acceptance_activity_count:
          ideInfo.code_acceptance_activity_count ?? "",

        plugin:
          ideInfo.last_known_plugin_version?.plugin ?? "",
        plugin_version:
          ideInfo.last_known_plugin_version?.plugin_version ?? "",

        ide_version:
          ideInfo.last_known_ide_version?.ide_version ?? ""
      });
    }
  }

  const headers = [
    "user_id",
    "user_login",
    "user_initiated_interaction_count",
    "code_generation_activity_count",
    "ide",
    "ide_user_initiated_interaction_count",
    "ide_code_generation_activity_count",
    "ide_code_acceptance_activity_count",
    "plugin",
    "plugin_version",
    "ide_version"
  ];

  const csv = [
    headers.join(","),
    ...rows.map(row =>
      headers.map(h => escapeCsv(row[h])).join(",")
    )
  ].join("\n");

  fs.writeFileSync(OUTPUT_FILE, csv, "utf8");

  console.log(`CSV generado: ${OUTPUT_FILE}`);
  console.log(`Filas generadas: ${rows.length}`);

} catch (err) {
  console.error("Error:", err);
}