import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callGateway } from "../_gateway.js";

export const copyManualTestCaseTool = hostedTool("copy_manual_test_case");

const id = (value: unknown) => String(value);

export async function handleCopyManualTestCase(args?: Record<string, unknown>) {
  return callGateway(
    args,
    endpoints.manualTestCaseAction(
      id(args?.projectId),
      id(args?.caseId),
      "copy"
    ),
    "POST"
  );
}
