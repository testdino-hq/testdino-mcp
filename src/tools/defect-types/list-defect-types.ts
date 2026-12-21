import { endpoints } from "../../lib/endpoints.js";
import { hostedTool } from "../../hosted/index.js";
import { callGateway } from "../_gateway.js";

export const listDefectTypesTool = hostedTool("list_defect_types");

export async function handleListDefectTypes(args?: Record<string, unknown>) {
  return callGateway(
    args,
    endpoints.defectTypes(String(args?.projectId)),
    "GET"
  );
}
