/**
 * List manual test suites tool
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface ListManualTestSuitesArgs {
  projectId: string;
  parentSuiteId?: string;
}

interface ListManualTestSuitesParams {
  projectId: string;
  parentSuiteId?: string;
}

export const listManualTestSuitesTool = hostedTool("list_manual_test_suites");

export async function handleListManualTestSuites(
  args?: ListManualTestSuitesArgs
) {
  // Read PAT from environment variable (set in mcp.json) or from args
  const token = getApiKey(args);

  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. " +
        "Please configure it in your .cursor/mcp.json file under the 'env' section."
    );
  }

  // Validate required parameter
  if (!args?.projectId) {
    throw new Error("projectId is required");
  }

  try {
    const params: ListManualTestSuitesParams = {
      projectId: String(args.projectId),
    };

    // Add optional parent suite filter
    if (args?.parentSuiteId) {
      params.parentSuiteId = String(args.parentSuiteId);
    }

    const listManualTestSuitesUrl = endpoints.listManualTestSuites(params);

    const response = await apiRequestJson<unknown>(listManualTestSuitesUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(response, null, 2),
        },
      ],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to list manual test suites: ${errorMessage}`, {
      cause: error,
    });
  }
}
