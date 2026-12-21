import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callManualTests } from "./_shared.js";

export const updateManualTestCaseCommentTool = hostedTool(
  "update_manual_test_case_comment"
);

const id = (value: unknown) => String(value);

export async function handleUpdateManualTestCaseComment(
  args?: Record<string, unknown>
) {
  return callManualTests(
    args,
    endpoints.manualTestCaseAction(
      id(args?.projectId),
      id(args?.caseId),
      `comments/${encodeURIComponent(id(args?.commentId))}`
    ),
    "PATCH",
    { body: args?.body }
  );
}
