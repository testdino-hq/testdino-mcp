import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callGateway } from "../_gateway.js";

export const editManualTestCaseDataTool = hostedTool(
  "edit_manual_test_case_data"
);

const id = (value: unknown) => String(value);

export async function handleEditManualTestCaseData(
  args?: Record<string, unknown>
) {
  const { projectId, caseId, token: _token, ...body } = args ?? {};
  return callGateway(
    args,
    endpoints.manualTestCaseAction(id(projectId), id(caseId), "test-data"),
    "POST",
    body
  );
}
