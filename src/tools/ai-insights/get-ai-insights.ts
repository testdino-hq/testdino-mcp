/**
 * Get AI Insights tool — project / run / test-case AI analysis.
 * Mirrors the streaming `get_ai_insights` tool; the level is inferred from
 * which ids are passed. Forwards to the gateway's get-ai-insights endpoint,
 * which composes the block and manages the lazy-generation lifecycle.
 */

import { endpoints } from "../../lib/endpoints.js";
import { ApiError, apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface GetAiInsightsArgs {
  projectId: string;
  testrun_id?: string;
  testcase_id?: string;
  environment?: string;
  dateRange?: string;
  fromDate?: string;
  toDate?: string;
}

export const getAiInsightsTool = hostedTool("get_ai_insights");

export async function handleGetAiInsights(args?: GetAiInsightsArgs) {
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

  // Case mode needs the run the case executed in — mirror the streaming
  // TESTRUN_ID_REQUIRED guard so the agent gets a clear error without a round-trip.
  if (args.testcase_id && !args.testrun_id) {
    const message =
      "Case mode needs both testrun_id and testcase_id — pass the run the case executed in. For the latest failing execution of a case, use debug_testcase(include_ai_insights=true) instead.";
    throw new ApiError(message, 400, {
      success: false,
      error: { code: "TESTRUN_ID_REQUIRED", message },
    });
  }

  try {
    const url = endpoints.getAiInsights({
      projectId: String(args.projectId),
      ...(args.testrun_id ? { testrun_id: String(args.testrun_id) } : {}),
      ...(args.testcase_id ? { testcase_id: String(args.testcase_id) } : {}),
      ...(args.environment ? { environment: String(args.environment) } : {}),
      ...(args.dateRange ? { dateRange: String(args.dateRange) } : {}),
      ...(args.fromDate ? { fromDate: String(args.fromDate) } : {}),
      ...(args.toDate ? { toDate: String(args.toDate) } : {}),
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
    throw new Error(`Failed to retrieve AI insights: ${errorMessage}`, {
      cause: error,
    });
  }
}
