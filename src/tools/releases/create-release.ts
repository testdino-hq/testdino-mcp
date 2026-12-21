/**
 * Create release tool — requires write permission.
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface CreateReleaseArgs {
  projectId: string;
  name: string;
  description?: string;
  note?: string;
  type?: string;
  parentReleaseId?: string;
  startDate?: string;
  endDate?: string;
  isStarted?: boolean;
  isCompleted?: boolean;
  startedAt?: string;
  completedAt?: string;
  linkedIssues?: unknown[];
  branch?: string;
  environment?: string;
  buildTarget?: {
    platform?: "web" | "ios" | "android" | "api";
    version?: string;
    buildNumber?: string;
    source?: string;
    deployUrl?: string;
  };
  testers?: string[];
}

export const createReleaseTool = hostedTool("create_release");

export async function handleCreateRelease(args?: CreateReleaseArgs) {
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
    const url = endpoints.createRelease(String(projectId));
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
    throw new Error(`Failed to create release: ${msg}`, { cause: error });
  }
}
