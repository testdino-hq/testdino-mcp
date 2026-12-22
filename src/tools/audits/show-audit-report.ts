/**
 * show_audit_report — a saved audit as a scorecard (MCP Apps).
 *
 * The hosted route answers with the hosted tool result itself, so this tool
 * returns it unchanged, errors included: a host that renders MCP Apps shows
 * the same card as the hosted connector, every other host the same text.
 */

import { endpoints } from "../../lib/endpoints.js";
import { ApiError, apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import type { ToolResult } from "../../lib/tool-result.js";
import { hostedTool } from "../../hosted/index.js";

export const AUDIT_REPORT_URI = "ui://testdino/audit-report/v1";

interface ShowAuditReportArgs {
  token?: string;
  projectId: string;
  reportId?: string;
  branch?: string;
}

// Copied from the hosted tools/list, card metadata included.
export const showAuditReportTool = hostedTool("show_audit_report");

function isToolResult(body: unknown): body is ToolResult {
  return (
    typeof body === "object" &&
    body !== null &&
    Array.isArray((body as { content?: unknown }).content)
  );
}

export async function handleShowAuditReport(
  args?: ShowAuditReportArgs
): Promise<ToolResult> {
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

  const url = endpoints.showAuditReport({
    projectId: String(args.projectId),
    ...(args.reportId ? { reportId: String(args.reportId) } : {}),
    ...(args.branch ? { branch: String(args.branch) } : {}),
  });

  try {
    return await apiRequestJson<ToolResult>(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (error) {
    // "Not found" and "couldn't load" come back as the hosted tool result with a 4xx/5xx status.
    if (error instanceof ApiError && isToolResult(error.body)) {
      return error.body;
    }
    throw error;
  }
}
