import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callGateway } from "../_gateway.js";

export const getSharedStepGroupTool = hostedTool("get_shared_step_group");

export async function handleGetSharedStepGroup(args?: Record<string, unknown>) {
  return callGateway(
    args,
    endpoints.sharedStepGroup(String(args?.projectId), String(args?.groupId)),
    "GET"
  );
}
