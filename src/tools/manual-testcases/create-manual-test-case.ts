/**
 * Create manual test case tool
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

type TestStep = Record<string, unknown>;
type FileData = Record<string, unknown>;

interface CreateManualTestCaseArgs {
  projectId: string;
  title: string;
  suiteName: string;
  description?: string;
  status?: "Active" | "Draft" | "Deprecated";
  testStepsDeclarationType?: "Classic" | "Gherkin";
  preconditions?: string;
  postconditions?: string;
  steps?: TestStep[];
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
  flags?: ("To be Automated" | "Is flaky" | "Muted")[];
  attachments?: FileData[];
  customFields?: Record<string, string>; // Custom fields as key-value pairs
  variables?: Record<string, unknown>[];
  datasets?: Record<string, unknown>[];
  issues?: unknown[];
  allowDuplicate?: boolean;
  comparedCaseIds?: string[];
}

interface CreateManualTestCaseBody {
  projectId: string;
  title: string;
  suiteName: string;
  description?: string;
  status?: string;
  testStepsDeclarationType?: string;
  preconditions?: string;
  postconditions?: string;
  steps?: TestStep[];
  priority?: string;
  severity?: string;
  type?: string;
  layer?: string;
  behavior?: string;
  automationStatus?: string;
  tags?: string;
  flags?: string[];
  attachments?: (FileData | string)[];
  customFields?: Record<string, string>;
  variables?: Record<string, unknown>[];
  datasets?: Record<string, unknown>[];
  issues?: unknown[];
  allowDuplicate?: boolean;
  comparedCaseIds: string[];
}

export const createManualTestCaseTool = hostedTool("create_manual_test_case");

export async function handleCreateManualTestCase(
  args?: CreateManualTestCaseArgs
) {
  // Read PAT from environment variable (set in mcp.json) or from args
  const token = getApiKey(args);

  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. " +
        "Please configure it in your .cursor/mcp.json file under the 'env' section."
    );
  }

  // Validate required parameters
  if (!args?.projectId) {
    throw new Error("projectId is required");
  }
  if (!args?.title) {
    throw new Error("title is required");
  }
  if (!args?.suiteName) {
    throw new Error("suiteName is required");
  }

  try {
    const body: CreateManualTestCaseBody = {
      projectId: String(args.projectId),
      title: String(args.title),
      suiteName: String(args.suiteName),
      // Sending the list, even empty, turns on TCM's duplicate check, as the hosted MCP does.
      comparedCaseIds: args.comparedCaseIds ?? [],
    };

    // Add optional fields
    if (args?.description) {
      body.description = String(args.description);
    }
    if (args?.status) {
      body.status = String(args.status);
    }
    if (args?.testStepsDeclarationType) {
      body.testStepsDeclarationType = String(args.testStepsDeclarationType);
    }
    if (args?.preconditions) {
      body.preconditions = String(args.preconditions);
    }
    if (args?.postconditions) {
      body.postconditions = String(args.postconditions);
    }
    if (args?.steps) {
      body.steps = args.steps;
    }
    if (args?.priority) {
      body.priority = String(args.priority);
    }
    if (args?.severity) {
      body.severity = String(args.severity);
    }
    if (args?.type) {
      body.type = String(args.type);
    }
    if (args?.layer) {
      body.layer = String(args.layer);
    }
    if (args?.behavior) {
      body.behavior = String(args.behavior);
    }
    if (args?.automationStatus) {
      body.automationStatus = String(args.automationStatus);
    }
    if (args?.tags) {
      body.tags = String(args.tags);
    }
    if (args?.flags) {
      body.flags = args.flags.map(String);
    }
    if (args?.attachments) {
      body.attachments = args.attachments;
    }
    if (args?.customFields) {
      body.customFields = args.customFields;
    }
    if (args?.variables) {
      body.variables = args.variables;
    }
    if (args?.datasets) {
      body.datasets = args.datasets;
    }
    if (args?.issues) {
      body.issues = args.issues;
    }
    if (args?.allowDuplicate !== undefined) {
      body.allowDuplicate = args.allowDuplicate;
    }

    const createManualTestCaseUrl = endpoints.createManualTestCase(
      String(args.projectId)
    );

    const response = await apiRequestJson<unknown>(createManualTestCaseUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body,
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
    throw new Error(`Failed to create manual test case: ${errorMessage}`, {
      cause: error,
    });
  }
}
