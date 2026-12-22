import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface GetExternalIssueArgs {
  token?: string;
  projectId: string;
  provider: "jira" | "linear" | "asana" | "monday" | "github";
  // Mirrors the streaming MCP tool: accepts one OR many issue IDs. The stdio
  // backend serves a single issue per request (path param), so the handler
  // fetches each ID and aggregates — the AI-facing contract stays the array
  // shape the streaming tool exposes.
  issueIds: string[];
  // Provider-specific read context (e.g. Jira `{ defaultApp }` to read from a
  // specific Atlassian site). Flattened into the query string.
  target?: Record<string, string | number | boolean>;
}

export const getExternalIssueTool = hostedTool("get_external_issue");

export async function handleGetExternalIssue(args?: GetExternalIssueArgs) {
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

  if (!Array.isArray(args?.issueIds) || args.issueIds.length === 0) {
    throw new Error("issueIds is required (a non-empty array of issue IDs)");
  }

  try {
    const response = await apiRequestJson<unknown>(
      endpoints.lookupExternalIssues({
        projectId: String(args.projectId),
        provider: String(args.provider),
      }),
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: { issueIds: args.issueIds, target: args.target },
      }
    );
    return {
      content: [{ type: "text", text: JSON.stringify(response) }],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to get external issue: ${errorMessage}`, {
      cause: error,
    });
  }
}
