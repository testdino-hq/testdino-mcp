import { endpoints } from "../../lib/endpoints.js";
import { callTestControls } from "./_shared.js";
import { hostedTool } from "../../hosted/index.js";

export const updateQuarantineTool = hostedTool("update_quarantine");

export async function handleUpdateQuarantine(args?: Record<string, unknown>) {
  return callTestControls(
    args,
    endpoints.quarantine(String(args?.projectId), String(args?.quarantine_id)),
    "PATCH"
  );
}
