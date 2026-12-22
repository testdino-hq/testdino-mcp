/**
 * Get Flake Verdict tool — compares a failing test's retry attempts within one
 * run and says whether the failure repeats. Mirrors the streaming
 * `get_flake_verdict` tool; the classification runs on the gateway.
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface GetFlakeVerdictArgs {
  projectId: string;
  testcase_id: string;
  testrun_id?: string;
}

export const getFlakeVerdictTool = hostedTool("get_flake_verdict");

export async function handleGetFlakeVerdict(args?: GetFlakeVerdictArgs) {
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
  if (!args.testcase_id) {
    throw new Error("testcase_id is required");
  }

  try {
    const url = endpoints.getFlakeVerdict({
      projectId: String(args.projectId),
      testcase_id: String(args.testcase_id),
      ...(args.testrun_id ? { testrun_id: String(args.testrun_id) } : {}),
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
    throw new Error(`Failed to get flake verdict: ${errorMessage}`, {
      cause: error,
    });
  }
}
