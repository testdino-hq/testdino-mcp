import { describe, expect, it } from "vitest";
import { hostedTool } from "../../../src/hosted/index.js";
import {
  assertCardsPresent,
  refreshTools,
  withNote,
  type Tool,
} from "../../../scripts/sync-hosted.js";

const card = (name: string): Tool => ({
  name,
  _meta: { ui: { resourceUri: `ui://testdino/tool/${name}/v1` } },
});
const audit = { uri: "ui://testdino/audit-report/v1" };

describe("hostedTool", () => {
  it("refuses a tool the hosted MCP does not have, naming the fix", () => {
    expect(() => hostedTool("no_such_tool")).toThrow(
      "unknown hosted tool no_such_tool: run npm run sync:hosted"
    );
  });
});

describe("assertCardsPresent", () => {
  it("refuses a dump taken without the card HTML, where no tool has a card", () => {
    expect(() =>
      assertCardsPresent({ tools: [{ name: "health" }], resources: [audit] })
    ).toThrow("the card HTML was not built");
  });

  it("refuses a dump without the audit scorecard", () => {
    expect(() =>
      assertCardsPresent({
        tools: [card("health")],
        resources: [{ uri: "ui://testdino/tool/health/v1" }],
      })
    ).toThrow("the card HTML was not built");
  });

  it("refuses a tool whose card is not listed", () => {
    expect(() =>
      assertCardsPresent({ tools: [card("health")], resources: [audit] })
    ).toThrow("health names a card that is not listed");
  });

  it("accepts a dump whose cards are all listed", () => {
    expect(() =>
      assertCardsPresent({
        tools: [card("health"), { name: "debug_testcase" }],
        resources: [audit, { uri: "ui://testdino/tool/health/v1" }],
      })
    ).not.toThrow();
  });
});

describe("refreshTools (partial refresh)", () => {
  const current: Tool[] = [
    { name: "a", description: "old a" },
    { name: "b", description: "old b" },
  ];
  const hosted: Tool[] = [
    { name: "b", description: "new b" },
    { name: "a", description: "new a" },
    { name: "c", description: "new c" },
  ];

  it("replaces only the named tools, in place, and adds none", () => {
    expect(refreshTools(current, hosted, ["b"])).toEqual([
      { name: "a", description: "old a" },
      { name: "b", description: "new b" },
    ]);
  });

  it("refuses a named tool that was never captured, which needs a full refresh", () => {
    expect(() => refreshTools(current, hosted, ["c"])).toThrow(
      "c not captured yet: a new tool needs a full refresh"
    );
  });

  it("refuses a named tool the hosted MCP no longer has", () => {
    expect(() => refreshTools([{ name: "gone" }], hosted, ["gone"])).toThrow(
      "gone is not on the hosted MCP"
    );
  });
});

describe("withNote", () => {
  const note = (sha: string) =>
    ` Partial refresh: a from master @ ${sha}; the next full refresh removes this note.`;

  it("adds the note once and replaces it on a repeat refresh of the same tools", () => {
    const once = withNote("Captured.", " Partial refresh: a from", note("111"));
    expect(withNote(once, " Partial refresh: a from", note("222"))).toBe(
      "Captured." + note("222")
    );
  });

  it("keeps the note of a refresh of other tools", () => {
    const first = withNote(
      "Captured.",
      " Partial refresh: a from",
      note("111")
    );
    expect(withNote(first, " Partial refresh: b from", " b.")).toBe(
      "Captured." + note("111") + " b."
    );
  });
});
