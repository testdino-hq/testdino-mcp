/**
 * Get Trace Analysis tool. Mirrors the streaming `get_trace_analysis` tool:
 * forwards to the gateway, which returns the stored trace facts when trace
 * analysis is on, and otherwise the signed trace URL and the Playwright CLI runbook.
 *
 * Note: unlike the streaming tool (where projectId is optional), this surface
 * routes on `/:projectId/get-trace-analysis`, so projectId is required here;
 * passing it alone still returns the runbook for a local trace.zip.
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface GetTraceAnalysisArgs {
  projectId: string;
  testcase_id?: string;
  testcase_ids?: string[] | null;
  testrun_id?: string;
  find?: string | null;
}

export const getTraceAnalysisTool = hostedTool("get_trace_analysis");

export async function handleGetTraceAnalysis(args?: GetTraceAnalysisArgs) {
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
    const url = endpoints.getTraceAnalysis({
      projectId: String(args.projectId),
      ...(args.testcase_id ? { testcase_id: String(args.testcase_id) } : {}),
      ...(args.testcase_ids?.length
        ? { testcase_ids: args.testcase_ids.join(",") }
        : {}),
      ...(args.testrun_id ? { testrun_id: String(args.testrun_id) } : {}),
      ...(args.find ? { find: String(args.find) } : {}),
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
    throw new Error(`Failed to retrieve trace analysis: ${errorMessage}`, {
      cause: error,
    });
  }
}
