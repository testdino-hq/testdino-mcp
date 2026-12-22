/**
 * Create exploratory session — requires write permission.
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface CreateSessionArgs {
  projectId: string;
  name: string;
  mission?: string;
  sessionType?: string;
  config?: string;
  environment?: string;
  releaseId?: string;
  assigneeUserId?: string;
  state?: string;
  estimate?: number;
  tags?: string[];
  linkedIssues?: unknown[];
  attachments?: unknown[];
}

export const createSessionTool = hostedTool("create_session");

export async function handleCreateSession(args?: CreateSessionArgs) {
  const token = getApiKey(args);
  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. Configure it in your .cursor/mcp.json under 'env'."
    );
  }
  if (!args?.projectId) throw new Error("projectId is required");
  if (!args?.name) throw new Error("name is required");

  try {
    const { projectId, ...body } = args;
    const url = endpoints.createSession(String(projectId));
    const response = await apiRequestJson<unknown>(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body,
    });
    return {
      content: [{ type: "text", text: JSON.stringify(response, null, 2) }],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to create session: ${msg}`, { cause: error });
  }
}
