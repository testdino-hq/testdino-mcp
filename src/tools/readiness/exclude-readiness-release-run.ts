import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callGateway } from "../_gateway.js";

export const excludeReadinessReleaseRunTool = hostedTool(
  "exclude_readiness_release_run"
);

export async function handleExcludeReadinessReleaseRun(
  args?: Record<string, unknown>
) {
  const { projectId, release_id, run_id, token: _token, ...body } = args ?? {};
  return callGateway(
    args,
    endpoints.readiness(
      String(projectId),
      `releases/${encodeURIComponent(String(release_id))}/runs/${encodeURIComponent(String(run_id))}/exclusion`
    ),
    "PUT",
    body
  );
}
