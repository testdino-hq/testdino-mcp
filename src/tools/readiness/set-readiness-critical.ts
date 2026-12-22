import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callGateway } from "../_gateway.js";

export const setReadinessCriticalTool = hostedTool("set_readiness_critical");

export async function handleSetReadinessCritical(
  args?: Record<string, unknown>
) {
  const { projectId, logical_key, token: _token, ...body } = args ?? {};
  return callGateway(
    args,
    endpoints.readiness(
      String(projectId),
      `critical/${encodeURIComponent(String(logical_key))}`
    ),
    "PUT",
    body
  );
}
