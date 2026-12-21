import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callGateway } from "../_gateway.js";

export const listReadinessReleasesTool = hostedTool("list_readiness_releases");

export async function handleListReadinessReleases(
  args?: Record<string, unknown>
) {
  const { projectId, token: _token, ...query } = args ?? {};
  return callGateway(
    args,
    endpoints.readiness(String(projectId), "releases", query),
    "GET"
  );
}
