/**
 * List exploratory sessions.
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface ListSessionsArgs {
  projectId: string;
  search?: string;
  status?: "active" | "closed";
  state?: string;
  sessionType?: string;
  assigneeUserId?: string;
  releaseId?: string;
  tags?: string;
  isClosed?: boolean;
  sortBy?: "createdAt" | "updatedAt" | "name";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export const listSessionsTool = hostedTool("list_sessions");

export async function handleListSessions(args?: ListSessionsArgs) {
  const token = getApiKey(args);
  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. Configure it in your .cursor/mcp.json under 'env'."
    );
  }
  if (!args?.projectId) throw new Error("projectId is required");

  try {
    const { releaseId, assigneeUserId, ...rest } = args;
    const url = endpoints.listSessions({
      ...rest,
      ...(releaseId ? { milestone: releaseId } : {}),
      ...(assigneeUserId ? { assignee: assigneeUserId } : {}),
    });
    const response = await apiRequestJson<unknown>(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return {
      content: [{ type: "text", text: JSON.stringify(response, null, 2) }],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to list sessions: ${msg}`, { cause: error });
  }
}
