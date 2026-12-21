/**
 * List the per-case execution records inside a manual run.
 * Each row shows the test case identity, current assignee, and current result.
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface ListRunTestCasesArgs {
  projectId: string;
  runId: string;
  search?: string;
  assignee?: string;
  result?: string;
  status?: string;
  sortBy?: "createdAt" | "updatedAt" | "status" | "caseKey";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export const listRunTestCasesTool = hostedTool("list_run_test_cases");

export async function handleListRunTestCases(args?: ListRunTestCasesArgs) {
  const token = getApiKey(args);
  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. Configure it in your .cursor/mcp.json under 'env'."
    );
  }
  if (!args?.projectId) throw new Error("projectId is required");
  if (!args?.runId) throw new Error("runId is required");

  try {
    const url = endpoints.listRunTestCases(args);
    const response = await apiRequestJson<unknown>(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return {
      content: [{ type: "text", text: JSON.stringify(response, null, 2) }],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to list run test cases: ${msg}`, { cause: error });
  }
}
