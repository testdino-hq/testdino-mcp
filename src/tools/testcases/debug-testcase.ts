/**
 * Debug test case tool for AI-assisted failure analysis
 * Fetches historical test case data and debugging prompt from the API
 * The AI client handles aggregation, pattern detection, and root cause analysis
 */

import { endpoints } from "../../lib/endpoints.js";
import { ApiError, apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface DebugTestCaseArgs {
  projectId: string;
  testcase_id?: string;
  testcase_name?: string;
  suite_file_path?: string;
  playwright_project?: string;
  testrun_id?: string;
  by_time_interval?: string;
}

export const debugTestCaseTool = hostedTool("debug_testcase");

export async function handleDebugTestCase(args?: DebugTestCaseArgs) {
  const token = getApiKey(args);

  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT (PAT) environment variable. " +
        "Please configure it in your .cursor/mcp.json file under the 'env' section."
    );
  }

  if (!args?.projectId) {
    throw new Error("projectId is required");
  }

  if (!args?.testcase_id && !args?.testcase_name) {
    throw new ApiError(
      "Provide testcase_id (the pw_test_id) or testcase_name.",
      400,
      {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Provide testcase_id (the pw_test_id) or testcase_name.",
        },
      }
    );
  }

  try {
    // Call the debug endpoint - API returns historical data and debugging_prompt
    const debugUrl = endpoints.debugTestCase({
      projectId: String(args.projectId),
      ...(args.testcase_id ? { testcase_id: String(args.testcase_id) } : {}),
      ...(args.testcase_name
        ? { testcase_name: String(args.testcase_name) }
        : {}),
      ...(args.suite_file_path
        ? { suite_file_path: String(args.suite_file_path) }
        : {}),
      ...(args.playwright_project
        ? { playwright_project: String(args.playwright_project) }
        : {}),
      ...(args.testrun_id ? { testrun_id: String(args.testrun_id) } : {}),
      ...(args.by_time_interval
        ? { by_time_interval: String(args.by_time_interval) }
        : {}),
    });

    const response = await apiRequestJson<unknown>(debugUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return {
      content: [{ type: "text", text: JSON.stringify(response) }],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to debug test case: ${errorMessage}`, {
      cause: error,
    });
  }
}
