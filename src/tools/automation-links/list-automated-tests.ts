/**
 * List automated tests tool — the source of pwTestId + fullTitle for linking
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { MISSING_PAT_MESSAGE, toolResult } from "./_shared.js";
import { hostedTool } from "../../hosted/index.js";

interface ListAutomatedTestsArgs {
  projectId: string;
  search?: string;
  linkStatus?: "all" | "linked" | "unlinked";
  cursor?: string;
  limit?: number;
}

export const listAutomatedTestsTool = hostedTool("list_automated_tests");

export async function handleListAutomatedTests(args?: ListAutomatedTestsArgs) {
  const token = getApiKey(args);
  if (!token) {
    throw new Error(MISSING_PAT_MESSAGE);
  }
  if (!args?.projectId) {
    throw new Error("projectId is required");
  }

  try {
    const url = endpoints.listAutomatedTests({
      projectId: String(args.projectId),
      search: args.search ? String(args.search) : undefined,
      linkStatus: args.linkStatus ? String(args.linkStatus) : undefined,
      cursor: args.cursor ? String(args.cursor) : undefined,
      limit: args.limit !== undefined ? Number(args.limit) : undefined,
    });
    const response = await apiRequestJson<unknown>(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return toolResult(response);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to list automated tests: ${errorMessage}`, {
      cause: error,
    });
  }
}
