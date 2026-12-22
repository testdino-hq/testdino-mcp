/**
 * Update one per-case execution record inside a run — set assignee, result, elapsed.
 * Mirrors what clicking "Assign to" + the result pill does in the UI.
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface UpdateRunTestCaseArgs {
  projectId: string;
  runId: string;
  rtcRef: string;
  updates: Record<string, unknown>;
}

export const updateRunTestCaseTool = hostedTool("update_run_test_case");

export async function handleUpdateRunTestCase(args?: UpdateRunTestCaseArgs) {
  const token = getApiKey(args);
  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. Configure it in your .cursor/mcp.json under 'env'."
    );
  }
  if (!args?.projectId) throw new Error("projectId is required");
  if (!args?.runId) throw new Error("runId is required");
  if (!args?.rtcRef) throw new Error("rtcRef is required");
  if (!args?.updates || typeof args.updates !== "object") {
    throw new Error("updates must be an object containing fields to modify");
  }

  try {
    const url = endpoints.updateRunTestCase(
      String(args.projectId),
      String(args.runId),
      String(args.rtcRef)
    );
    const response = await apiRequestJson<unknown>(url, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: { updates: args.updates },
    });
    return {
      content: [{ type: "text", text: JSON.stringify(response, null, 2) }],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to update run test case: ${msg}`, { cause: error });
  }
}
