/**
 * Bulk link automated tests tool — up to 500 case ↔ test pairs in one call
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { MISSING_PAT_MESSAGE, toolResult } from "./_shared.js";
import { hostedTool } from "../../hosted/index.js";

interface BulkLinkRow {
  manualTestCaseId: string;
  pwTestId: string;
  fullTitle: string;
  displayTitle?: string;
}

interface BulkLinkAutomatedTestsArgs {
  projectId: string;
  links: BulkLinkRow[];
}

export const bulkLinkAutomatedTestsTool = hostedTool(
  "bulk_link_automated_tests"
);

export async function handleBulkLinkAutomatedTests(
  args?: BulkLinkAutomatedTestsArgs
) {
  const token = getApiKey(args);
  if (!token) {
    throw new Error(MISSING_PAT_MESSAGE);
  }
  if (!args?.projectId) {
    throw new Error("projectId is required");
  }
  if (!Array.isArray(args?.links) || args.links.length === 0) {
    throw new Error("links must be a non-empty array");
  }
  if (args.links.length > 500) {
    throw new Error("links accepts at most 500 items per call");
  }

  try {
    const url = endpoints.bulkLinkAutomatedTests(String(args.projectId));
    const response = await apiRequestJson<unknown>(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: { links: args.links },
    });
    return toolResult(response);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to bulk link automated tests: ${errorMessage}`, {
      cause: error,
    });
  }
}
