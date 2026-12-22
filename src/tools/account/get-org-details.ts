import { endpoints } from "../../lib/endpoints.js";
import { callAccount } from "./_shared.js";
import { hostedTool } from "../../hosted/index.js";

export const getOrgDetailsTool = hostedTool("get_org_details");

export async function handleGetOrgDetails(args?: Record<string, unknown>) {
  const { orgId, token: _token, ...query } = args ?? {};
  return callAccount(
    args,
    endpoints.orgDetails(String(orgId), query),
    "get organization details"
  );
}
