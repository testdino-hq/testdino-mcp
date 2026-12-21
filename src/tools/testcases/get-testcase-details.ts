/**
 * Get test case details tool with flexible search capabilities
 */
import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface GetTestCaseDetailsArgs {
  projectId: string;
  testcase_id?: string;
  testcase_name?: string;
  testrun_id?: string;
  by_fulltitle?: string;
  by_testrun_ids?: string;
  // Deprecated aliases retained for backward compatibility (mirrors streaming).
  testcaseid?: string;
  by_title?: string;
  by_testrun_id?: string;
  include_history?: boolean;
  history_limit?: number;
  steps_filter?: "failed_only";
}

export const getTestCaseDetailsTool = hostedTool("get_testcase_details");

export async function handleGetTestCaseDetails(args?: GetTestCaseDetailsArgs) {
  // Read PAT from environment variable (set in mcp.json) or from args
  const token = getApiKey(args);

  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. " +
        "Please configure it in your .cursor/mcp.json file under the 'env' section."
    );
  }

  try {
    // The server resolves aliases and missing identifiers, exactly as it does
    // for the hosted tool; every argument goes as given.
    const queryParams: Record<string, string> = {};
    for (const [key, value] of Object.entries(args ?? {})) {
      if (
        key !== "token" &&
        value !== undefined &&
        value !== null &&
        value !== ""
      ) {
        queryParams[key] = String(value);
      }
    }

    // Build URL with query parameters using endpoints helper
    const testCaseDetailsUrl = endpoints.getTestCaseDetails(
      queryParams as Parameters<typeof endpoints.getTestCaseDetails>[0]
    );

    const response = await apiRequestJson<unknown>(testCaseDetailsUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return {
      content: [{ type: "text", text: JSON.stringify(response) }],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to retrieve test case details: ${errorMessage}`, {
      cause: error,
    });
  }
}
