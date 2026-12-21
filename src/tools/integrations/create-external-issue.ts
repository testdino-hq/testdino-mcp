import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface ExternalIssueSource {
  type: string;
  id: string;
  runId?: string;
  testRunId?: string;
  caseId?: string;
}

interface CreateExternalIssueArgs {
  token?: string;
  projectId: string;
  provider: "jira" | "linear" | "asana" | "monday" | "github";
  source: ExternalIssueSource;
  summary?: string;
  description?: string;
  target?: Record<string, unknown>;
  linkBack?: boolean;
  idempotencyKey?: string;
  preview?: boolean;
}

export const createExternalIssueTool = hostedTool("create_external_issue");

export async function handleCreateExternalIssue(
  args?: CreateExternalIssueArgs
) {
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

  if (!args?.provider) {
    throw new Error("provider is required");
  }

  if (!args?.source?.type || !args?.source?.id) {
    throw new Error(
      "source.type and source.id are required — identify the TestDino entity (e.g. a test case or test run) the issue is about"
    );
  }

  try {
    const url = endpoints.createExternalIssue({
      projectId: String(args.projectId),
      provider: String(args.provider),
    });

    const source: Record<string, string> = {
      type: String(args.source.type),
      id: String(args.source.id),
    };
    if (args.source.runId !== undefined) {
      source.runId = String(args.source.runId);
    }
    if (args.source.testRunId !== undefined) {
      source.testRunId = String(args.source.testRunId);
    }
    if (args.source.caseId !== undefined) {
      source.caseId = String(args.source.caseId);
    }

    const body: Record<string, unknown> = { source };

    if (args.summary !== undefined) {
      body.summary = String(args.summary);
    }
    if (args.description !== undefined) {
      body.description = String(args.description);
    }
    if (args.target !== undefined) {
      body.target = args.target;
    }
    if (args.linkBack !== undefined) {
      body.linkBack = args.linkBack;
    }
    if (args.idempotencyKey !== undefined) {
      body.idempotencyKey = String(args.idempotencyKey);
    }
    if (args.preview !== undefined) {
      body.preview = args.preview;
    }

    const response = await apiRequestJson<unknown>(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body,
    });

    return {
      content: [{ type: "text", text: JSON.stringify(response, null, 2) }],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to create external issue: ${errorMessage}`, {
      cause: error,
    });
  }
}
