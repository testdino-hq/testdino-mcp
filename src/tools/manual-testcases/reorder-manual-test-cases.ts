import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callManualTests } from "./_shared.js";

export const reorderManualTestCasesTool = hostedTool(
  "reorder_manual_test_cases"
);

const id = (value: unknown) => String(value);

export async function handleReorderManualTestCases(
  args?: Record<string, unknown>
) {
  return callManualTests(
    args,
    endpoints.manualTestCases(id(args?.projectId), "reorder"),
    "POST",
    { caseOrders: args?.caseOrders }
  );
}
