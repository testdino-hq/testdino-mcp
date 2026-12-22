/**
 * Get release tool — releaseId accepts internal _id or counter-style ID.
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface GetReleaseArgs {
  projectId: string;
  releaseId: string;
}

export const getReleaseTool = hostedTool("get_release");

export async function handleGetRelease(args?: GetReleaseArgs) {
  const token = getApiKey(args);
  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. Configure it in your .cursor/mcp.json under 'env'."
    );
  }
  if (!args?.projectId) throw new Error("projectId is required");
  if (!args?.releaseId) throw new Error("releaseId is required");

  try {
    const url = endpoints.getRelease({
      projectId: args.projectId,
      releaseId: args.releaseId,
    });
    const response = await apiRequestJson<unknown>(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return {
      content: [{ type: "text", text: JSON.stringify(response, null, 2) }],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to get release: ${msg}`, { cause: error });
  }
}
