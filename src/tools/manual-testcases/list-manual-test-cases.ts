/**
 * List manual test cases tool
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface ListManualTestCasesArgs {
  projectId: string;
  time?: "last 1 hour" | "Last 5 hours" | "Yesterday" | "last 7 days";
  search?: string;
  suiteId?: string;
  status?: string;
  priority?: "high" | "medium" | "low" | "Not set";
  severity?:
    | "Blocker"
    | "critical"
    | "major"
    | "Normal"
    | "minor"
    | "trivial"
    | "Not set";
  type?:
    | "functional"
    | "smoke"
    | "regression"
    | "security"
    | "performance"
    | "e2e"
    | "Integration"
    | "API"
    | "Unit"
    | "Accessability"
    | "Compatibility"
    | "Acceptance"
    | "Exploratory"
    | "Usability"
    | "Other";
  layer?: "e2e" | "api" | "unit" | "not set";
  behavior?: "positive" | "negative" | "destructive" | "Not set";
  automationStatus?: "Manual" | "Automated" | "To be automated";
  tags?: string;
  limit?: number;
}

interface ListManualTestCasesParams {
  projectId: string;
  time?: string;
  search?: string;
  suiteId?: string;
  status?: string;
  priority?: string;
  severity?: string;
  type?: string;
  layer?: string;
  behavior?: string;
  automationStatus?: string;
  tags?: string;
  limit?: number;
}

export const listManualTestCasesTool = hostedTool("list_manual_test_cases");

export async function handleListManualTestCases(
  args?: ListManualTestCasesArgs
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
    const params: ListManualTestCasesParams = {
      projectId: String(args.projectId),
    };

    // Add optional filters
    if (args?.time) {
      params.time = String(args.time);
    }
    if (args?.search) {
      params.search = String(args.search);
    }
    if (args?.suiteId) {
      params.suiteId = String(args.suiteId);
    }
    if (args?.status) {
      params.status = String(args.status);
    }
    if (args?.priority) {
      params.priority = String(args.priority);
    }
    if (args?.severity) {
      params.severity = String(args.severity);
    }
    if (args?.type) {
      params.type = String(args.type);
    }
    if (args?.layer) {
      params.layer = String(args.layer);
    }
    if (args?.behavior) {
      params.behavior = String(args.behavior);
    }
    if (args?.automationStatus) {
      params.automationStatus = String(args.automationStatus);
    }
    if (args?.tags) {
      params.tags = String(args.tags);
    }
    if (args?.limit !== undefined) {
      params.limit = Number(args.limit);
    } else {
      params.limit = 10; // Default limit
    }

    const listManualTestCasesUrl = endpoints.listManualTestCases(params);

    const response = await apiRequestJson<unknown>(listManualTestCasesUrl, {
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
    throw new Error(`Failed to list manual test cases: ${errorMessage}`, {
      cause: error,
    });
  }
}
