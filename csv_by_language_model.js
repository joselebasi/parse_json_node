const fs = require("fs");

const INPUT_FILE = "info.ndjson";
const OUTPUT_FILE = "output_language_model.csv";

function csvEscape(value) {
  if (value === null || value === undefined) return "";
  return `"${String(value).replace(/"/g, '""')}"`;
}

const headers = [
  "user_id",
  "user_login",
  "user_initiated_interaction_count",
  "code_generation_activity_count",
  "model",
  "language",
  "language_model_code_generation_activity_count",
  "language_model_code_acceptance_activity_count",
  "loc_suggested_to_add_sum",
  "loc_suggested_to_delete_sum",
  "loc_added_sum",
  "loc_deleted_sum"
];

try {
  const rows = [];

  const lines = fs
    .readFileSync(INPUT_FILE, "utf8")
    .split(/\r?\n/)
    .filter(line => line.trim());

  for (const line of lines) {
    const record = JSON.parse(line);

    const {
      user_id,
      user_login,
      user_initiated_interaction_count,
      code_generation_activity_count
    } = record;

    const languageModels = record.totals_by_language_model || [];

    if (languageModels.length === 0) {
      rows.push({
        user_id,
        user_login,
        user_initiated_interaction_count,
        code_generation_activity_count,
        model: "",
        language: "",
        language_model_code_generation_activity_count: "",
        language_model_code_acceptance_activity_count: "",
        loc_suggested_to_add_sum: "",
        loc_suggested_to_delete_sum: "",
        loc_added_sum: "",
        loc_deleted_sum: ""
      });
      continue;
    }

    for (const item of languageModels) {
      rows.push({
        user_id,
        user_login,
        user_initiated_interaction_count,
        code_generation_activity_count,

        model: item.model ?? "",
        language: item.language ?? "",

        language_model_code_generation_activity_count:
          item.code_generation_activity_count ?? "",

        language_model_code_acceptance_activity_count:
          item.code_acceptance_activity_count ?? "",

        loc_suggested_to_add_sum:
          item.loc_suggested_to_add_sum ?? "",

        loc_suggested_to_delete_sum:
          item.loc_suggested_to_delete_sum ?? "",

        loc_added_sum:
          item.loc_added_sum ?? "",

        loc_deleted_sum:
          item.loc_deleted_sum ?? ""
      });
    }
  }

  const csvContent = [
    headers.join(","),
    ...rows.map(row =>
      headers.map(header => csvEscape(row[header])).join(",")
    )
  ].join("\n");

  fs.writeFileSync(OUTPUT_FILE, csvContent, "utf8");

  console.log(`CSV generado: ${OUTPUT_FILE}`);
  console.log(`Filas generadas: ${rows.length}`);
} catch (error) {
  console.error("Error:", error);
}