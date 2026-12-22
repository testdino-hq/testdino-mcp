/**
 * Link automated test tool — one automated test → one manual test case
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { MISSING_PAT_MESSAGE, toolResult } from "./_shared.js";
import { hostedTool } from "../../hosted/index.js";

interface LinkAutomatedTestArgs {
  projectId: string;
  caseId: string;
  pwTestId: string;
  fullTitle: string;
  displayTitle?: string;
}

export const linkAutomatedTestTool = hostedTool("link_automated_test");

export async function handleLinkAutomatedTest(args?: LinkAutomatedTestArgs) {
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
  if (!args?.pwTestId) {
    throw new Error("pwTestId is required");
  }
  if (!args?.fullTitle) {
    throw new Error("fullTitle is required");
  }

  try {
    const body: Record<string, string> = {
      pwTestId: String(args.pwTestId),
      fullTitle: String(args.fullTitle),
    };
    if (args.displayTitle !== undefined) {
      body.displayTitle = String(args.displayTitle);
    }
    const url = endpoints.linkAutomatedTest(
      String(args.projectId),
      String(args.caseId)
    );
    const response = await apiRequestJson<unknown>(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body,
    });
    return toolResult(response);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to link automated test: ${errorMessage}`, {
      cause: error,
    });
  }
}
