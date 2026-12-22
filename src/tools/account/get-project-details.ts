import { endpoints } from "../../lib/endpoints.js";
import { callAccount } from "./_shared.js";
import { hostedTool } from "../../hosted/index.js";

export const getProjectDetailsTool = hostedTool("get_project_details");

export async function handleGetProjectDetails(args?: Record<string, unknown>) {
  const { projectId, token: _token, ...query } = args ?? {};
  return callAccount(
    args,
    endpoints.projectDetails(String(projectId), query),
    "get project details"
  );
}
