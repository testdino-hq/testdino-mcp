/**
 * Get run details tool
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface GetRunDetailsArgs {
  projectId: string;
  testrun_id?: string;
  counter?: string | number;
  include_ai_insights?: boolean;
}

interface GetRunDetailsParams {
  projectId: string;
  testrun_id?: string;
  counter?: string | number;
  include_ai_insights?: boolean;
}

export const getRunDetailsTool = hostedTool("get_run_details");

export async function handleGetRunDetails(args?: GetRunDetailsArgs) {
  // Read PAT from environment variable (set in mcp.json) or from args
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
    // Build query parameters
    const params: GetRunDetailsParams = {
      projectId: String(args.projectId),
    };

    if (args.testrun_id) {
      params.testrun_id = String(args.testrun_id);
    }

    if (args.counter !== undefined) {
      // Forward as-is: a number stays a number (single run), a string stays a
      // string (comma-separated batch). Do NOT coerce with Number() — that would
      // turn "47,48" into NaN and drop the batch.
      params.counter = args.counter;
    }

    if (args.include_ai_insights === true) {
      params.include_ai_insights = true;
    }

    const runDetailsUrl = endpoints.getRunDetails(params);

    const response = await apiRequestJson<unknown>(runDetailsUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    // Always return output directly as text content, never write to file
    // This ensures the output is displayed directly regardless of size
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
    throw new Error(`Failed to retrieve test run details: ${errorMessage}`, {
      cause: error,
    });
  }
}
