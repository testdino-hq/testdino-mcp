import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callManualTests } from "../manual-testcases/_shared.js";

export const updateManualTestSuiteTool = hostedTool("update_manual_test_suite");

const id = (value: unknown) => String(value);

export async function handleUpdateManualTestSuite(
  args?: Record<string, unknown>
) {
  const { projectId, suiteId, token: _token, ...body } = args ?? {};
  return callManualTests(
    args,
    endpoints.manualTestSuite(id(projectId), id(suiteId)),
    "PATCH",
    body
  );
}
