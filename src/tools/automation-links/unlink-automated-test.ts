/**
 * Unlink automated test tool — remove one link by linkId
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { MISSING_PAT_MESSAGE, toolResult } from "./_shared.js";
import { hostedTool } from "../../hosted/index.js";

interface UnlinkAutomatedTestArgs {
  projectId: string;
  caseId: string;
  linkId: string;
}

export const unlinkAutomatedTestTool = hostedTool("unlink_automated_test");

export async function handleUnlinkAutomatedTest(
  args?: UnlinkAutomatedTestArgs
) {
  const token = getApiKey(args);
  if (!token) {
    throw new Error(MISSING_PAT_MESSAGE);
  }
  if (!args?.projectId) {
    throw new Error("projectId is required");
  }
  if (!args?.caseId) {
    throw new Error("caseId is required");
  }
  if (!args?.linkId) {
    throw new Error("linkId is required");
  }

  try {
    const url = endpoints.unlinkAutomatedTest(
      String(args.projectId),
      String(args.caseId),
      String(args.linkId)
    );
    const response = await apiRequestJson<unknown>(url, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    return toolResult(response);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to unlink automated test: ${errorMessage}`, {
      cause: error,
    });
  }
}
