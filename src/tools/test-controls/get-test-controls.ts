import { endpoints } from "../../lib/endpoints.js";
import { callTestControls } from "./_shared.js";
import { hostedTool } from "../../hosted/index.js";

export const getTestControlsTool = hostedTool("get_test_controls");

export async function handleGetTestControls(args?: Record<string, unknown>) {
  return callTestControls(
    args,
    endpoints.testControl(String(args?.projectId), String(args?.testcase_id))
  );
}
