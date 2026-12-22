import { endpoints } from "../../lib/endpoints.js";
import { callTestControls } from "./_shared.js";
import { hostedTool } from "../../hosted/index.js";

export const listTestControlsTool = hostedTool("list_test_controls");

export async function handleListTestControls(args?: Record<string, unknown>) {
  return callTestControls(args, endpoints.listTestControls(args ?? {}));
}
