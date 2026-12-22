import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callGateway } from "../_gateway.js";

export const searchReadinessTestsTool = hostedTool("search_readiness_tests");

export async function handleSearchReadinessTests(
  args?: Record<string, unknown>
) {
  const { projectId, release_id, token: _token, ...query } = args ?? {};
  return callGateway(
    args,
    endpoints.readiness(
      String(projectId),
      `releases/${encodeURIComponent(String(release_id))}/tests`,
      query
    ),
    "GET"
  );
}
