import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";

// The gateway route validates the body with the hosted tool's schema, so it is sent as given.
export async function callManualTests(
  args: Record<string, unknown> | undefined,
  url: string,
  method: "POST" | "PATCH",
  body: Record<string, unknown> = {}
) {
  const token = getApiKey(args);
  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. Please configure it in your .cursor/mcp.json file under the 'env' section."
    );
  }
  try {
    const response = await apiRequestJson<unknown>(url, {
      method,
      headers: { Authorization: `Bearer ${token}` },
      body,
    });
    return { content: [{ type: "text", text: JSON.stringify(response) }] };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to call manual tests: ${msg}`, { cause: error });
  }
}
