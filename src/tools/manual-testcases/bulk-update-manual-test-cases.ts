import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callManualTests } from "./_shared.js";

export const bulkUpdateManualTestCasesTool = hostedTool(
  "bulk_update_manual_test_cases"
);

const id = (value: unknown) => String(value);

export async function handleBulkUpdateManualTestCases(
  args?: Record<string, unknown>
) {
  const { projectId, token: _token, ...body } = args ?? {};
  return callManualTests(
    args,
    endpoints.manualTestCases(id(projectId), "bulk-update"),
    "POST",
    body
  );
}
