import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callGateway } from "../_gateway.js";

export const createSharedStepGroupTool = hostedTool("create_shared_step_group");

export async function handleCreateSharedStepGroup(
  args?: Record<string, unknown>
) {
  const { projectId, token: _token, ...body } = args ?? {};
  return callGateway(
    args,
    endpoints.sharedStepGroups(String(projectId)),
    "POST",
    body
  );
}
