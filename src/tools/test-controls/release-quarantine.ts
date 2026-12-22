import { endpoints } from "../../lib/endpoints.js";
import { callTestControls } from "./_shared.js";
import { hostedTool } from "../../hosted/index.js";

export const releaseQuarantineTool = hostedTool("release_quarantine");

export async function handleReleaseQuarantine(args?: Record<string, unknown>) {
  return callTestControls(
    args,
    `${endpoints.quarantine(String(args?.projectId), String(args?.quarantine_id))}/release`,
    "POST"
  );
}
