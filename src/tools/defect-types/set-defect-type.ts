import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callGateway } from "../_gateway.js";

export const setDefectTypeTool = hostedTool("set_defect_type");

export async function handleSetDefectType(args?: Record<string, unknown>) {
  const {
    projectId,
    testrun_id,
    testcase_id,
    token: _token,
    ...body
  } = args ?? {};
  return callGateway(
    args,
    endpoints.defectTypes(
      String(projectId),
      `runs/${encodeURIComponent(String(testrun_id))}/tests/${encodeURIComponent(String(testcase_id))}`
    ),
    "PUT",
    body
  );
}
