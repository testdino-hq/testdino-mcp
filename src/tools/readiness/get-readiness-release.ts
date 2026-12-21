import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callGateway } from "../_gateway.js";

export const getReadinessReleaseTool = hostedTool("get_readiness_release");

export async function handleGetReadinessRelease(
  args?: Record<string, unknown>
) {
  return callGateway(
    args,
    endpoints.readiness(
      String(args?.projectId),
      `releases/${encodeURIComponent(String(args?.release_id))}`
    ),
    "GET"
  );
}
