import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callGateway } from "../_gateway.js";

export const updateSharedStepGroupTool = hostedTool("update_shared_step_group");

export async function handleUpdateSharedStepGroup(
  args?: Record<string, unknown>
) {
  const { projectId, groupId, token: _token, ...body } = args ?? {};
  return callGateway(
    args,
    endpoints.sharedStepGroup(String(projectId), String(groupId)),
    "PATCH",
    body
  );
}
