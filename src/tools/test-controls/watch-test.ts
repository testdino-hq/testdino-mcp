import { endpoints } from "../../lib/endpoints.js";
import { callTestControls } from "./_shared.js";
import { hostedTool } from "../../hosted/index.js";

export const watchTestTool = hostedTool("watch_test");

export async function handleWatchTest(args?: Record<string, unknown>) {
  return callTestControls(
    args,
    `${endpoints.testControl(String(args?.projectId), String(args?.testcase_id))}/watch`,
    "PUT"
  );
}
