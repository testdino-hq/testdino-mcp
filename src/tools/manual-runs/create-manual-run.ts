/**
 * Create manual test run — requires write permission.
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface CreateManualRunArgs {
  projectId: string;
  name: string;
  note?: string;
  environment?: string;
  releaseId?: string;
  state?: string;
  selectionMode?: "all" | "selected";
  testCaseIds?: string[];
  suiteIds?: string[];
  includeUnsorted?: boolean;
  forecast?: unknown;
  tags?: string[];
  linkedIssues?: unknown[];
  attachments?: unknown[];
  links?: unknown[];
}

export const createManualRunTool = hostedTool("create_manual_run");

export async function handleCreateManualRun(args?: CreateManualRunArgs) {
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
    const url = endpoints.createManualRun(String(projectId));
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
    throw new Error(`Failed to create manual run: ${msg}`, { cause: error });
  }
}
