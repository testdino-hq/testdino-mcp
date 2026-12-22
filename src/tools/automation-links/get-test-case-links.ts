/**
 * Get test case links tool — a manual case's automated-test links with metrics
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { MISSING_PAT_MESSAGE, toolResult } from "./_shared.js";
import { hostedTool } from "../../hosted/index.js";

interface GetTestCaseLinksArgs {
  projectId: string;
  caseId: string;
  days?: number;
}

export const getTestCaseLinksTool = hostedTool("get_test_case_links");

export async function handleGetTestCaseLinks(args?: GetTestCaseLinksArgs) {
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

  try {
    const url = endpoints.getTestCaseLinks({
      projectId: String(args.projectId),
      caseId: String(args.caseId),
      days: args.days !== undefined ? Number(args.days) : undefined,
    });
    const response = await apiRequestJson<unknown>(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return toolResult(response);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to get test case links: ${errorMessage}`, {
      cause: error,
    });
  }
}
