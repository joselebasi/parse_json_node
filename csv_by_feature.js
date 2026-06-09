const fs = require("fs");

const INPUT_FILE = "info.ndjson";
const OUTPUT_FILE = "output_total_feature.csv";

function csvEscape(value) {
  if (value === null || value === undefined) return "";
  return `"${String(value).replace(/"/g, '""')}"`;
}

const headers = [
  "user_id",
  "user_login",
  "user_initiated_interaction_count",
  "code_generation_activity_count",
  "feature",
  "feature_user_initiated_interaction_count",
  "feature_code_generation_activity_count",
  "feature_code_acceptance_activity_count",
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

    const features = record.totals_by_feature || [];

    if (features.length === 0) {
      rows.push({
        user_id,
        user_login,
        user_initiated_interaction_count,
        code_generation_activity_count,
        feature: "",
        feature_user_initiated_interaction_count: "",
        feature_code_generation_activity_count: "",
        feature_code_acceptance_activity_count: "",
        loc_suggested_to_add_sum: "",
        loc_suggested_to_delete_sum: "",
        loc_added_sum: "",
        loc_deleted_sum: ""
      });
      continue;
    }

    for (const feature of features) {
      rows.push({
        user_id,
        user_login,
        user_initiated_interaction_count,
        code_generation_activity_count,

        feature: feature.feature ?? "",
        feature_user_initiated_interaction_count:
          feature.user_initiated_interaction_count ?? "",
        feature_code_generation_activity_count:
          feature.code_generation_activity_count ?? "",
        feature_code_acceptance_activity_count:
          feature.code_acceptance_activity_count ?? "",

        loc_suggested_to_add_sum:
          feature.loc_suggested_to_add_sum ?? "",
        loc_suggested_to_delete_sum:
          feature.loc_suggested_to_delete_sum ?? "",
        loc_added_sum:
          feature.loc_added_sum ?? "",
        loc_deleted_sum:
          feature.loc_deleted_sum ?? ""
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
  console.log(`Total filas: ${rows.length}`);

} catch (error) {
  console.error("Error procesando NDJSON:", error);
}