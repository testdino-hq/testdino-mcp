/**
 * List releases tool — Releases are called "Milestones" in the data model.
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface ListReleasesArgs {
  projectId: string;
  search?: string;
  type?: string;
  isCompleted?: boolean;
  parentReleaseId?: string;
  status?: string;
  sortBy?: "createdAt" | "startDate" | "endDate" | "name";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export const listReleasesTool = hostedTool("list_releases");

export async function handleListReleases(args?: ListReleasesArgs) {
  const token = getApiKey(args);
  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. Configure it in your .cursor/mcp.json under 'env'."
    );
  }
  if (!args?.projectId) throw new Error("projectId is required");

  try {
    const { parentReleaseId, ...rest } = args;
    const url = endpoints.listReleases({
      ...rest,
      ...(parentReleaseId ? { parentMilestone: parentReleaseId } : {}),
    });
    const response = await apiRequestJson<unknown>(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return {
      content: [{ type: "text", text: JSON.stringify(response, null, 2) }],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to list releases: ${msg}`, { cause: error });
  }
}
