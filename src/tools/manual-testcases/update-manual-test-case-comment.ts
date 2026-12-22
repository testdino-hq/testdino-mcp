import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callGateway } from "../_gateway.js";

export const updateManualTestCaseCommentTool = hostedTool(
  "update_manual_test_case_comment"
);

const id = (value: unknown) => String(value);

export async function handleUpdateManualTestCaseComment(
  args?: Record<string, unknown>
) {
  return callGateway(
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
