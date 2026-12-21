/**
 * Get re-run selection tool — read-only. Pairs with rerun_test: this one
 * answers what would run and how, that one acts.
 */

import { endpoints } from "../../lib/endpoints.js";
import { getApiKey } from "../../lib/env.js";
import { postRerun } from "./_rerun.js";
import { hostedTool } from "../../hosted/index.js";

interface GetRerunSelectionArgs {
  projectId?: string;
  runId?: string;
  scope?: string;
  testIds?: string[];
  excludeTestIds?: string[];
}

export const getRerunSelectionTool = hostedTool("get_rerun_selection");

export async function handleGetRerunSelection(args?: GetRerunSelectionArgs) {
  const token = getApiKey(args);

  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. " +
        "Please configure it in your .cursor/mcp.json file under the 'env' section."
    );
  }

  if (!args?.projectId) {
    throw new Error("projectId is required");
  }

  if (!args?.runId) {
    throw new Error("runId is required");
  }

  try {
    return await postRerun(
      endpoints.getRerunSelection(String(args.projectId)),
      token,
      // An unset field is absent from the JSON, not null.
      {
        runId: String(args.runId),
        scope: args.scope,
        testIds: args.testIds,
        excludeTestIds: args.excludeTestIds,
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to resolve the re-run selection: ${errorMessage}`, {
      cause: error,
    });
  }
}
