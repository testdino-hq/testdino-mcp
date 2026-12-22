import { endpoints } from "../../lib/endpoints.js";
import { callTestControls } from "./_shared.js";
import { hostedTool } from "../../hosted/index.js";

export const quarantineTestsTool = hostedTool("quarantine_tests");

export async function handleQuarantineTests(args?: Record<string, unknown>) {
  return callTestControls(
    args,
    endpoints.quarantines(String(args?.projectId)),
    "POST"
  );
}
