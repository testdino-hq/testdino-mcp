import { apiRequestJson } from "../lib/request.js";
import { getApiKey } from "../lib/env.js";

// The gateway route validates its input with the hosted tool's schema, so values are sent as given.
export async function callGateway(
  args: Record<string, unknown> | undefined,
  url: string,
  method: "GET" | "POST" | "PATCH" | "PUT",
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
      ...(method === "GET" ? {} : { body }),
    });
    return { content: [{ type: "text", text: JSON.stringify(response) }] };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to call TestDino: ${msg}`, { cause: error });
  }
}
