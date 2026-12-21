/**
 * Verify Fix tool — splits a test's run history at a baseline run and reports
 * whether the fix held. Mirrors the streaming `verify_fix` tool; the
 * comparison runs on the gateway.
 */

import { endpoints } from "../../lib/endpoints.js";
import { ApiError, apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface VerifyFixArgs {
  projectId: string;
  testcase_id?: string;
  testcase_name?: string;
  baseline_run_id: string;
  suite_file_path?: string;
  playwright_project?: string;
}

export const verifyFixTool = hostedTool("verify_fix");

export async function handleVerifyFix(args?: VerifyFixArgs) {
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
  if (!args.testcase_id && !args.testcase_name) {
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
  if (!args.baseline_run_id) {
    throw new Error("baseline_run_id is required");
  }

  try {
    const url = endpoints.verifyFix({
      projectId: String(args.projectId),
      ...(args.testcase_id ? { testcase_id: String(args.testcase_id) } : {}),
      ...(args.testcase_name
        ? { testcase_name: String(args.testcase_name) }
        : {}),
      baseline_run_id: String(args.baseline_run_id),
      ...(args.suite_file_path
        ? { suite_file_path: String(args.suite_file_path) }
        : {}),
      ...(args.playwright_project
        ? { playwright_project: String(args.playwright_project) }
        : {}),
    });

    const response = await apiRequestJson<unknown>(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return {
      content: [{ type: "text", text: JSON.stringify(response, null, 2) }],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to verify fix: ${errorMessage}`, { cause: error });
  }
}
