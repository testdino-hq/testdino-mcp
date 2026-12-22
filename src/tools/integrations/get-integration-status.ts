import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface GetIntegrationStatusArgs {
  token?: string;
  projectId: string;
  provider: "jira" | "linear" | "asana" | "monday" | "github";
  includeCreateOptions?: boolean;
  target?: Record<string, string | number | boolean>;
}

export const getIntegrationStatusTool = hostedTool("get_integration_status");

export async function handleGetIntegrationStatus(
  args?: GetIntegrationStatusArgs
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

  try {
    const url = endpoints.getIntegrationStatus({
      projectId: String(args.projectId),
      provider: String(args.provider),
      ...(args.includeCreateOptions !== undefined
        ? { includeCreateOptions: args.includeCreateOptions }
        : {}),
      ...(args.target ? { target: args.target } : {}),
    });

    const response = await apiRequestJson<unknown>(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return {
      content: [{ type: "text", text: JSON.stringify(response, null, 2) }],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to get integration status: ${errorMessage}`, {
      cause: error,
    });
  }
}
