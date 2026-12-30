import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callGateway } from "../_gateway.js";

export const listSharedStepGroupsTool = hostedTool("list_shared_step_groups");

export async function handleListSharedStepGroups(
  args?: Record<string, unknown>
) {
  const { projectId, token: _token, ...query } = args ?? {};
  return callGateway(
    args,
    endpoints.sharedStepGroups(String(projectId), query),
    "GET"
  );
}
