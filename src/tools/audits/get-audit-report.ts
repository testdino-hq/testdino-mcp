/**
 * get_audit_report — read-only TestDino Playwright audit reads.
 *
 * Three modes via `action`:
 *   context → returns the audit checklist + branchSignals
 *             (topFailingTests, topFlakyTests, topSlowTests, recentRuns).
 *             STEP 1 of the audit flow.
 *   list    → browses previously submitted audit reports.
 *   get     → retrieves one saved report by reportId.
 *
 * Companion to `submit_audit_report` (write). Read + write live on separate
 * tools per the MCP safety model. Matches the streaming implementation.
 */

import { endpoints } from "../../lib/endpoints.js";
import { ApiError, apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { detectBranch, normalizeAuditErrorMessage } from "./shared.js";
import { hostedTool } from "../../hosted/index.js";

type GetAuditReportAction = "context" | "list" | "get";

interface GetAuditReportArgs {
  token?: string;
  projectId: string;
  action: GetAuditReportAction;
  branch?: string;
  reportId?: string;
  limit?: number;
  page?: number;
}

export const getAuditReportTool = hostedTool("get_audit_report");

export async function handleGetAuditReport(args?: GetAuditReportArgs) {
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

  if (!args?.action) {
    throw new Error("action is required");
  }

  const VALID_ACTIONS: GetAuditReportAction[] = ["context", "list", "get"];
  if (!VALID_ACTIONS.includes(String(args.action) as GetAuditReportAction)) {
    throw new Error(
      `Invalid action '${args.action}'. Must be one of: ${VALID_ACTIONS.join(", ")}`
    );
  }

  const action = String(args.action) as GetAuditReportAction;
  const explicitBranch =
    typeof args.branch === "string" && args.branch.trim()
      ? args.branch.trim()
      : undefined;

  try {
    let response: unknown;

    if (action === "context") {
      const inferredBranch = explicitBranch || detectBranch();
      const contextUrl = endpoints.getAuditContext({
        projectId: String(args.projectId),
        ...(inferredBranch ? { branch: inferredBranch } : {}),
      });

      response = await apiRequestJson(contextUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
    } else if (action === "list") {
      const listUrl = endpoints.listAuditReports({
        projectId: String(args.projectId),
        branch: explicitBranch,
        limit: args.limit,
        page: args.page,
      });

      response = await apiRequestJson(listUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
    } else if (action === "get") {
      if (!args.reportId) {
        // The route needs the id in its path; answer as the hosted tool does.
        throw new ApiError("reportId is required when action='get'", 400, {
          success: false,
          message: "reportId is required when action='get'",
        });
      }

      const getUrl = endpoints.getAuditReport({
        projectId: String(args.projectId),
        reportId: String(args.reportId),
      });

      response = await apiRequestJson(getUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
    }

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
    throw new Error(
      `Failed to get audit report: ${normalizeAuditErrorMessage(errorMessage)}`,
      { cause: error }
    );
  }
}
