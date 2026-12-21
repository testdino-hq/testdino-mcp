import { endpoints } from "../../lib/endpoints.js";
import { callTestControls } from "./_shared.js";
import { hostedTool } from "../../hosted/index.js";

export const setTestCriticalTool = hostedTool("set_test_critical");

export async function handleSetTestCritical(args?: Record<string, unknown>) {
  return callTestControls(
    args,
    `${endpoints.testControl(String(args?.projectId), String(args?.testcase_id))}/critical`,
    "PUT"
  );
}
