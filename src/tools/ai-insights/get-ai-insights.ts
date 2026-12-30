/**
 * Get AI Insights tool — project or run AI analysis.
 * Mirrors the streaming `get_ai_insights` tool; passing testrun_id
 * picks the run. Forwards to the gateway's get-ai-insights endpoint,
 * which composes the block and manages the lazy-generation lifecycle.
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface GetAiInsightsArgs {
  projectId: string;
  testrun_id?: string;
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

  try {
    const url = endpoints.getAiInsights({
      projectId: String(args.projectId),
      ...(args.testrun_id ? { testrun_id: String(args.testrun_id) } : {}),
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
