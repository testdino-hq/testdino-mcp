import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callManualTests } from "./_shared.js";

export const restoreManualTestCaseVersionTool = hostedTool(
  "restore_manual_test_case_version"
);

const id = (value: unknown) => String(value);

export async function handleRestoreManualTestCaseVersion(
  args?: Record<string, unknown>
) {
  return callManualTests(
    args,
    endpoints.manualTestCaseAction(
      id(args?.projectId),
      id(args?.caseId),
      `versions/${encodeURIComponent(id(args?.versionNumber))}/restore`
    ),
    "POST",
    // As hosted: an empty reason is not sent.
    args?.reason ? { reason: args.reason } : {}
  );
}
