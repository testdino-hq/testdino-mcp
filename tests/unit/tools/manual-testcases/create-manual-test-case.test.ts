import { describe, it, expect, afterEach } from "vitest";
import {
  mockFetchSuccess,
  restoreFetch,
  getLastFetchOptions,
} from "../../../helpers/mockFetch.js";
import { createArgs } from "../../../helpers/mockTypes.js";
import { handleCreateManualTestCase } from "../../../../src/tools/manual-testcases/create-manual-test-case.js";

describe("handleCreateManualTestCase", () => {
  afterEach(() => {
    restoreFetch();
  });

  it("throws when title is missing", async () => {
    await expect(
      handleCreateManualTestCase(
        createArgs({ title: undefined, suiteName: "Suite" })
      )
    ).rejects.toThrow("title is required");
  });

  it("throws when suiteName is missing", async () => {
    await expect(
      handleCreateManualTestCase(
        createArgs({ title: "Test", suiteName: undefined })
      )
    ).rejects.toThrow("suiteName is required");
  });

  it("should forward all optional params to the API", async () => {
    mockFetchSuccess({ id: "tc-full" });

    await handleCreateManualTestCase(
      createArgs({
        title: "Full test",
        suiteName: "Full Suite",
        description: "A full description",
        status: "Active",
        testStepsDeclarationType: "Classic",
        preconditions: "User is logged in",
        postconditions: "User is logged out",
        steps: [
          {
            action: "Click login",
            expectedResult: "Login form appears",
            attachments: ["https://example.com/step.png"],
          },
        ],
        priority: "high",
        severity: "critical",
        type: "functional",
        layer: "e2e",
        behavior: "positive",
        automationStatus: "Automated",
        tags: "smoke,regression",
        flags: ["To be Automated", "Is flaky"],
        attachments: ["https://example.com/case.png"],
        customFields: { team: "backend", sprint: "42" },
      })
    );

    const options = getLastFetchOptions();
    expect(options?.method).toBe("POST");

    const body = JSON.parse(options?.body as string);
    expect(body.projectId).toBe("test-project-id");
    expect(body.title).toBe("Full test");
    expect(body.suiteName).toBe("Full Suite");
    expect(body.description).toBe("A full description");
    expect(body.status).toBe("Active");
    expect(body.testStepsDeclarationType).toBe("Classic");
    expect(body.preconditions).toBe("User is logged in");
    expect(body.postconditions).toBe("User is logged out");
    expect(body.steps).toHaveLength(1);
    expect(body.steps[0].action).toBe("Click login");
    expect(body.steps[0].attachments).toEqual(["https://example.com/step.png"]);
    expect(body.priority).toBe("high");
    expect(body.severity).toBe("critical");
    expect(body.type).toBe("functional");
    expect(body.layer).toBe("e2e");
    expect(body.behavior).toBe("positive");
    expect(body.automationStatus).toBe("Automated");
    expect(body.tags).toBe("smoke,regression");
    expect(body.flags).toEqual(["To be Automated", "Is flaky"]);
    expect(body.attachments).toEqual(["https://example.com/case.png"]);
    expect(body.customFields).toEqual({ team: "backend", sprint: "42" });
  });

  it("sends POST request with correct body", async () => {
    mockFetchSuccess({ id: "tc-new" });

    await handleCreateManualTestCase(
      createArgs({
        title: "Login flow test",
        suiteName: "Auth Suite",
        description: "Tests the login flow",
        priority: "high",
        status: "Active",
      })
    );

    const options = getLastFetchOptions();
    expect(options?.method).toBe("POST");

    const body = JSON.parse(options?.body as string);
    expect(body.projectId).toBe("test-project-id");
    expect(body.title).toBe("Login flow test");
    expect(body.suiteName).toBe("Auth Suite");
    expect(body.description).toBe("Tests the login flow");
    expect(body.priority).toBe("high");
    expect(body.status).toBe("Active");
  });

  it("always sends comparedCaseIds, so TCM runs its duplicate check", async () => {
    mockFetchSuccess({ id: "tc-1" });
    await handleCreateManualTestCase(
      createArgs({ title: "Login", suiteName: "Auth" })
    );
    const body = JSON.parse(getLastFetchOptions()?.body as string);
    expect(body.comparedCaseIds).toEqual([]);
    expect(body).not.toHaveProperty("allowDuplicate");
  });

  it("sends the agent's answer to a duplicate warning", async () => {
    mockFetchSuccess({ id: "tc-2" });
    await handleCreateManualTestCase(
      createArgs({
        title: "Login",
        suiteName: "Auth",
        allowDuplicate: true,
        comparedCaseIds: ["TC-1", "TC-2"],
      })
    );
    const body = JSON.parse(getLastFetchOptions()?.body as string);
    expect(body.allowDuplicate).toBe(true);
    expect(body.comparedCaseIds).toEqual(["TC-1", "TC-2"]);
  });

  it("sends allowDuplicate false as given", async () => {
    mockFetchSuccess({ id: "tc-3" });
    await handleCreateManualTestCase(
      createArgs({ title: "Login", suiteName: "Auth", allowDuplicate: false })
    );
    const body = JSON.parse(getLastFetchOptions()?.body as string);
    expect(body.allowDuplicate).toBe(false);
  });

  it("sends an empty string as given, as hosted does", async () => {
    mockFetchSuccess({ id: "tc-4" });
    await handleCreateManualTestCase(
      createArgs({ title: "Login", suiteName: "Auth", description: "" })
    );
    const body = JSON.parse(getLastFetchOptions()?.body as string);
    expect(body.description).toBe("");
  });
});
