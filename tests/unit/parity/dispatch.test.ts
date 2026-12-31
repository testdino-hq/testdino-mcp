// A tool call through the server answers as the hosted MCP does: the same
// result shape, the same error shape, and the same input validation.

import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../../../src/server.js";
import { CARD_TOOLS } from "../../../src/lib/tool-cards.js";

let client: Client;
const P = "project_x";

beforeAll(async () => {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await createServer().connect(serverSide);
  client = new Client({ name: "dispatch-test", version: "0" });
  await client.connect(clientSide);
});

afterAll(() => client.close());

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.TESTDINO_PAT;
});

function respond(status: number, body: unknown) {
  const fetchMock = vi.fn(async () => ({
    ok: status < 400,
    status,
    statusText: status < 400 ? "OK" : "Error",
    headers: new Headers(),
    json: async () => body,
    text: async () => JSON.stringify(body),
  }));
  vi.stubGlobal("fetch", fetchMock);
  process.env.TESTDINO_PAT = "td_pat_test";
  return fetchMock;
}

const sentBody = (fetchMock: ReturnType<typeof respond>) =>
  JSON.parse(
    (fetchMock.mock.calls[0] as unknown as [string, { body?: string }])[1]
      ?.body ?? "{}"
  );

describe("tool results", () => {
  it("returns the body as compact JSON text and structuredContent", async () => {
    respond(200, { items: [{ id: "r1" }], pagination: { page: 1 } });
    const result = await client.callTool({
      name: "list_testruns",
      arguments: { projectId: P },
    });
    expect(result.isError).toBe(false);
    expect(result.content).toEqual([
      { type: "text", text: '{"items":[{"id":"r1"}],"pagination":{"page":1}}' },
    ]);
    expect(result.structuredContent).toEqual({
      items: [{ id: "r1" }],
      pagination: { page: 1 },
    });
  });

  it("returns a server refusal as isError with the body and statusCode", async () => {
    respond(404, { success: false, message: "Release not found" });
    const result = await client.callTool({
      name: "get_release",
      arguments: { projectId: P, releaseId: "nope" },
    });
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toEqual({
      statusCode: 404,
      success: false,
      message: "Release not found",
    });
  });

  it("returns a re-run refusal the same way", async () => {
    respond(400, {
      success: false,
      error: { code: "MODE_REQUIRED", message: "ask" },
    });
    const result = await client.callTool({
      name: "rerun_test",
      arguments: { projectId: P, runId: "test_run_a1", confirm: true },
    });
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toMatchObject({
      statusCode: 400,
      error: { code: "MODE_REQUIRED" },
    });
  });
});

describe("input validation", () => {
  it("refuses a wrong type before any request", async () => {
    const fetchMock = respond(200, {});
    const result = await client.callTool({
      name: "list_testruns",
      arguments: { projectId: P, limit: "ten" },
    });
    expect(result.isError).toBe(true);
    expect((result.content as { text: string }[])[0].text).toMatch(
      /^MCP error -32602: Input validation error: Invalid arguments for tool list_testruns:/
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses a missing required argument and an out-of-range value", async () => {
    const fetchMock = respond(200, {});
    const missing = await client.callTool({
      name: "get_release",
      arguments: { projectId: P },
    });
    const range = await client.callTool({
      name: "quarantine_tests",
      arguments: {
        projectId: P,
        testcase_ids: ["t1"],
        reason: "r",
        ends_in_days: 91,
      },
    });
    expect(missing.isError).toBe(true);
    expect(range.isError).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("drops an argument the tool does not declare", async () => {
    const fetchMock = respond(200, {});
    await client.callTool({
      name: "quarantine_tests",
      arguments: {
        projectId: P,
        testcase_ids: ["t1"],
        reason: "r",
        surprise: "x",
      },
    });
    expect(sentBody(fetchMock)).not.toHaveProperty("surprise");
  });

  it("answers an unknown tool as not found", async () => {
    await expect(
      client.callTool({ name: "no_such_tool", arguments: {} })
    ).rejects.toThrow(/Tool no_such_tool not found/);
  });
});

describe("strict objects", () => {
  it("refuses an unknown key in submit_audit_report's target, as hosted zod does", async () => {
    const fetchMock = respond(201, {});
    const result = await client.callTool({
      name: "submit_audit_report",
      arguments: {
        projectId: P,
        orgId: "org_x",
        markdownReport: "# r",
        target: { value: "checkout", featureName: "checkout" },
      },
    });
    expect(result.isError).toBe(true);
    expect((result.content as { text: string }[])[0].text).toContain(
      "Unrecognized key(s) in object: 'featureName'"
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("attachments", () => {
  it("forwards a stray attachment so the server refuses it, as hosted does", async () => {
    for (const [name, extra] of [
      ["create_manual_test_case", { title: "t", suiteName: "s" }],
      ["create_manual_run", { name: "r" }],
    ] as const) {
      const fetchMock = respond(400, {
        success: false,
        message: "not supported",
      });
      const result = await client.callTool({
        name,
        arguments: { projectId: P, ...extra, attachments: ["/tmp/a.png"] },
      });
      expect(result.isError).toBe(true);
      expect(sentBody(fetchMock).attachments).toEqual(["/tmp/a.png"]);
    }
  });

  it("forwards attachment objects unchanged", async () => {
    const fetchMock = respond(201, { success: true });
    const attachment = { url: "https://example.com/a.png", fileName: "a.png" };
    await client.callTool({
      name: "create_manual_test_case",
      arguments: {
        projectId: P,
        title: "t",
        suiteName: "s",
        attachments: [attachment],
      },
    });
    expect(sentBody(fetchMock).attachments).toEqual([attachment]);
  });
});

// The hosted route answers with the hosted tool result itself; the package must hand it over
// unchanged so an MCP Apps host renders the same card and every other host shows the same text.
describe("MCP Apps audit card", () => {
  const card = {
    content: [
      { type: "text", text: "TestDino audit on main: 91/100 · Strong." },
    ],
    structuredContent: { schemaVersion: 1, score: 91, band: "Strong" },
  };

  it("returns the hosted show_audit_report result unchanged", async () => {
    const fetchMock = respond(200, card);
    const result = await client.callTool({
      name: "show_audit_report",
      arguments: { projectId: P, reportId: "audit_1" },
    });
    expect(result).toEqual(card);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      { headers: Record<string, string> },
    ];
    expect(url).toMatch(/\/api\/mcp\/project_x\/audit-card\?reportId=audit_1$/);
    expect(init.headers.Authorization).toBe("Bearer td_pat_test");
  });

  it("returns the hosted 'not found' result as is, not a reshaped API error", async () => {
    const notFound = {
      content: [{ type: "text", text: "Audit report not found." }],
      isError: true,
    };
    respond(404, notFound);
    const result = await client.callTool({
      name: "show_audit_report",
      arguments: { projectId: P, reportId: "audit_missing" },
    });
    expect(result).toEqual(notFound);
  });

  it("answers a scope refusal like every other tool", async () => {
    respond(403, {
      success: false,
      error: { code: "FORBIDDEN", message: "no" },
    });
    const result = await client.callTool({
      name: "show_audit_report",
      arguments: { projectId: P },
    });
    expect(result.isError).toBe(true);
    expect(JSON.stringify(result.content)).toContain("FORBIDDEN");
  });

  it("reads the card resource from the hosted MCP with the PAT", async () => {
    const contents = [
      {
        uri: "ui://testdino/audit-report/v1",
        mimeType: "text/html;profile=mcp-app",
        text: "<html><script></script></html>",
        _meta: { ui: { csp: {}, prefersBorder: false } },
      },
    ];
    const fetchMock = respond(200, { contents });
    const result = await client.readResource({
      uri: "ui://testdino/audit-report/v1",
    });
    expect(result.contents).toEqual(contents);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      { headers: Record<string, string> },
    ];
    expect(url).toMatch(/\/api\/mcp\/ui\/audit-report$/);
    expect(init.headers.Authorization).toBe("Bearer td_pat_test");
  });

  it.each(CARD_TOOLS)(
    "reads the %s card from its own hosted tool card route",
    async (tool) => {
      const uri = `ui://testdino/tool/${tool}/v1`;
      const contents = [
        {
          uri,
          mimeType: "text/html;profile=mcp-app",
          text: "<html><script></script></html>",
          _meta: { ui: { csp: {}, prefersBorder: false } },
        },
      ];
      const fetchMock = respond(200, { contents });
      const result = await client.readResource({ uri });
      expect(result.contents).toEqual(contents);
      const [url, init] = fetchMock.mock.calls[0] as unknown as [
        string,
        { headers: Record<string, string> },
      ];
      expect(url.endsWith(`/api/mcp/ui/tools/${tool}`)).toBe(true);
      expect(init.headers.Authorization).toBe("Bearer td_pat_test");
    }
  );

  it("serves a card for exactly the tools whose copied definition names one", async () => {
    const { tools } = await client.listTools();
    const named = tools
      .map(
        (t) =>
          (t._meta as { ui?: { resourceUri?: string } } | undefined)?.ui
            ?.resourceUri
      )
      .filter(
        (uri): uri is string =>
          typeof uri === "string" && uri.startsWith("ui://testdino/tool/")
      );
    expect(named.sort()).toEqual(
      CARD_TOOLS.map((t) => `ui://testdino/tool/${t}/v1`).sort()
    );
  });

  it("asks for the PAT instead of reading a card without one", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(
      client.readResource({ uri: "ui://testdino/tool/list_testruns/v1" })
    ).rejects.toThrow(/Missing TESTDINO_PAT/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(["__proto__", "ui://testdino/tool/nope/v1"])(
    "has no card resource for %s",
    async (uri) => {
      await expect(client.readResource({ uri })).rejects.toThrow();
    }
  );

  it("reports the card resource as unavailable when the hosted MCP cannot serve it", async () => {
    respond(404, { success: false, message: "Audit card is not available" });
    await expect(
      client.readResource({ uri: "ui://testdino/audit-report/v1" })
    ).rejects.toThrow(/Resource unavailable/);
  });
});

describe("shared step groups", () => {
  const groupId = "tcm_ssg_0123456789abcdef01234567";
  const base = "/api/mcp/manual-tests/project_x/shared-step-groups";
  const group = {
    name: "Login",
    steps: [{ action: "Sign in", expectedResult: "Dashboard", data: "user" }],
  };

  it("lists groups with encoded filters and no request body", async () => {
    const fetchMock = respond(200, { data: [] });
    await client.callTool({
      name: "list_shared_step_groups",
      arguments: {
        projectId: P,
        status: "all",
        search: "a & b",
        page: 2,
        limit: 100,
      },
    });
    const [url, options] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(new URL(url).pathname).toBe(base);
    expect(Object.fromEntries(new URL(url).searchParams)).toEqual({
      status: "all",
      search: "a & b",
      page: "2",
      limit: "100",
    });
    expect(options.method).toBe("GET");
    expect(options.body).toBeUndefined();
  });

  it.each(["", ".", ".."])(
    "refuses group id %j before URL normalization can change the route",
    async (invalidId) => {
      const fetchMock = respond(200, {});
      for (const name of [
        "get_shared_step_group",
        "update_shared_step_group",
      ]) {
        const result = await client.callTool({
          name,
          arguments: {
            projectId: P,
            groupId: invalidId,
            ...(name === "update_shared_step_group"
              ? { status: "archived" }
              : {}),
          },
        });
        expect(result.isError).toBe(true);
        expect(result.structuredContent).toEqual({
          statusCode: 400,
          success: false,
          message: "groupId must be a shared step group id (tcm_ssg_…)",
        });
      }
      expect(fetchMock).not.toHaveBeenCalled();
    }
  );

  it("encodes the group id and keeps usage details", async () => {
    const body = {
      success: true,
      data: { usedBy: [{ id: "TC-1" }], usedByTotal: 51 },
    };
    const fetchMock = respond(200, body);
    const result = await client.callTool({
      name: "get_shared_step_group",
      arguments: { projectId: P, groupId: "g/1" },
    });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining(base + "/g%2F1"),
      expect.objectContaining({ method: "GET" })
    );
    expect(result.structuredContent).toEqual(body);
  });

  it.each([
    ["create_shared_step_group", "POST", base, group],
    ["update_shared_step_group", "PATCH", base + "/" + groupId, group],
    [
      "update_shared_step_group",
      "PATCH",
      base + "/" + groupId,
      { status: "archived" },
    ],
    [
      "update_shared_step_group",
      "PATCH",
      base + "/" + groupId,
      { status: "active" },
    ],
  ] as const)(
    "routes %s with %s and only the changes in the body (%#)",
    async (name, method, path, changes) => {
      const fetchMock = respond(200, { success: true });
      const ids =
        method === "POST" ? { projectId: P } : { projectId: P, groupId };
      await client.callTool({ name, arguments: { ...ids, ...changes } });
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringMatching(path + "$"),
        expect.objectContaining({ method })
      );
      expect(sentBody(fetchMock)).toEqual(changes);
    }
  );

  it("preserves a saved edit and its archive warning", async () => {
    const body = {
      success: true,
      warnings: ["Archive refused"],
      data: {
        affectedCount: 2,
        statusChange: { status: "archived", applied: false, statusCode: 403 },
      },
    };
    const fetchMock = respond(200, body);
    const result = await client.callTool({
      name: "update_shared_step_group",
      arguments: { projectId: P, groupId, name: "Login", status: "archived" },
    });
    expect(sentBody(fetchMock)).toEqual({ name: "Login", status: "archived" });
    expect(result.structuredContent).toEqual(body);
  });

  it.each([
    ["list_shared_step_groups", { limit: 101 }],
    ["get_shared_step_group", {}],
    ["create_shared_step_group", { name: "Login", steps: [] }],
    [
      "create_shared_step_group",
      { name: "Login", steps: Array(201).fill({ action: "Step" }) },
    ],
    ["update_shared_step_group", { groupId, status: "deleted" }],
  ] as const)(
    "rejects invalid %s input before HTTP (%#)",
    async (name, args) => {
      const fetchMock = respond(200, {});
      const result = await client.callTool({
        name,
        arguments: { projectId: P, ...args },
      });
      expect(result.isError).toBe(true);
      expect(fetchMock).not.toHaveBeenCalled();
    }
  );

  it.each([
    ["create_shared_step_group", group],
    ["update_shared_step_group", { groupId, status: "archived" }],
  ] as const)("returns the read-only refusal for %s", async (name, args) => {
    respond(403, { success: false, error: "TOKEN_READ_ONLY" });
    const result = await client.callTool({
      name,
      arguments: { projectId: P, ...args },
    });
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toMatchObject({
      statusCode: 403,
      error: "TOKEN_READ_ONLY",
    });
  });

  it("keeps shared references between ordinary steps on create and update", async () => {
    const steps = [
      { action: "Open" },
      { sharedGroupId: groupId },
      { action: "Close" },
    ];
    const create = respond(201, { success: true });
    await client.callTool({
      name: "create_manual_test_case",
      arguments: { projectId: P, title: "Access", suiteName: "Smoke", steps },
    });
    expect(sentBody(create).steps).toEqual(steps);
    const update = respond(200, { success: true });
    await client.callTool({
      name: "update_manual_test_case",
      arguments: { projectId: P, caseId: "TC-1", updates: { steps } },
    });
    expect(sentBody(update).updates).toEqual({ steps });
  });

  it("keeps the block reference alongside expanded steps when reading a case", async () => {
    const data = {
      stepLayout: [{ kind: "blockRef", groupId }],
      steps: { classic: group.steps },
    };
    respond(200, { success: true, data });
    const result = await client.callTool({
      name: "get_manual_test_case",
      arguments: { projectId: P, caseId: "TC-1" },
    });
    expect(result.structuredContent).toEqual({ success: true, data });
  });

  it("keeps the conflict when a group is omitted and forwards explicit removal", async () => {
    const steps = [{ action: "Open" }];
    const ids = { projectId: P, caseId: "TC-1" };
    const name = "update_manual_test_case";
    const conflict = {
      success: false,
      code: "SHARED_STEPS_IN_USE",
      details: { groups: [{ id: groupId, name: "Login" }] },
    };
    respond(409, conflict);
    const result = await client.callTool({
      name,
      arguments: { ...ids, updates: { steps } },
    });
    expect(result.structuredContent).toMatchObject({
      statusCode: 409,
      ...conflict,
    });
    const update = respond(200, { success: true });
    const updates = { steps, removeSharedGroups: true };
    await client.callTool({ name, arguments: { ...ids, updates } });
    expect(sentBody(update).updates).toEqual(updates);
  });
});
