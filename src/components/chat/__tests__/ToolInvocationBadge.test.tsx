import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationBadge } from "../ToolInvocationBadge";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

function makeInvocation(
  toolName: string,
  args: Record<string, string>,
  state: "call" | "result" = "result",
  result?: string
): ToolInvocation {
  if (state === "result") {
    return { toolCallId: "id", toolName, args, state: "result", result: result ?? "ok" } as ToolInvocation;
  }
  return { toolCallId: "id", toolName, args, state: "call" } as ToolInvocation;
}

test("str_replace_editor create shows Creating label", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "src/App.tsx" })}
    />
  );
  expect(screen.getByText("Creating App.tsx")).toBeDefined();
});

test("str_replace_editor str_replace shows Editing label", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "str_replace", path: "src/Button.tsx" })}
    />
  );
  expect(screen.getByText("Editing Button.tsx")).toBeDefined();
});

test("str_replace_editor insert shows Editing label", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "insert", path: "src/index.tsx" })}
    />
  );
  expect(screen.getByText("Editing index.tsx")).toBeDefined();
});

test("str_replace_editor view shows Reading label", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "view", path: "src/utils.ts" })}
    />
  );
  expect(screen.getByText("Reading utils.ts")).toBeDefined();
});

test("file_manager rename shows Renaming label", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("file_manager", { command: "rename", path: "src/old.tsx" })}
    />
  );
  expect(screen.getByText("Renaming old.tsx")).toBeDefined();
});

test("file_manager delete shows Deleting label", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("file_manager", { command: "delete", path: "src/Card.tsx" })}
    />
  );
  expect(screen.getByText("Deleting Card.tsx")).toBeDefined();
});

test("unknown tool shows raw tool name", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("some_unknown_tool", {})}
    />
  );
  expect(screen.getByText("some_unknown_tool")).toBeDefined();
});

test("pending state renders spinner, no green dot", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "App.tsx" }, "call")}
    />
  );
  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("result state renders green dot, no spinner", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "App.tsx" }, "result", "ok")}
    />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
});
