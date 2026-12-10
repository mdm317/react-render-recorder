import type { CommitHistoryFormatOptions } from "@/features/options/recording-option";
import type {
  CommitHistoryLines,
  HookChangeSummary,
  HistoryLine,
  RenderReason,
} from "@/features/commit-history/lines/build-commit-history-lines";
import { formatDurationMsInline } from "@/utils/format-duration";
import { formatAncestorPath, formatDisplayName, formatHookSource } from "./format-label";
import { formatHookValue, formatValueForLLM } from "./format-value";

function printChangeSummary(changeSummary: HookChangeSummary): string {
  switch (changeSummary.kind) {
    case "replaced":
      return `${formatHookValue(changeSummary.prev)} → ${formatHookValue(changeSummary.next)}`;
    case "changed-fields":
      return "changed fields:";
    case "references-changed":
      return "references changed";
  }
}

// same wording as react-devtools-shared Profiler/WhatChanged.js; keys follow its " (a, b)" style
function printRenderReason(reason: RenderReason): string {
  switch (reason.kind) {
    case "first-mount":
      return "This is the first time the component rendered.";
    case "context-changed":
      if (reason.keys != null) return `• Context changed: (${reason.keys.join(", ")})`;
      return reason.contextCount > 0 ? "• Context changed:" : "• Context changed";
    case "hooks-changed":
      if (reason.hookCount === 0) return "• Hooks changed";
      return reason.hookCount === 1 ? "• Hook changed:" : "• Hooks changed:";
    case "props-changed":
      return `• Props changed: (${reason.keys.join(", ")})`;
    case "state-changed":
      return `• State changed: (${reason.keys.join(", ")})`;
    case "parent-rendered":
      return "The parent component rendered.";
  }
}

function printLines(line: HistoryLine, options: CommitHistoryFormatOptions): string[] {
  // hook and context lines nest under their reason when every render is listed
  const hookIndent = options.includeAllRenders ? "  " : "";
  switch (line.kind) {
    case "commit":
      return [
        "",
        `## Commit ${line.commitNumber} (${line.mountedComponentCount} mounted, ${line.rerenderedComponentCount} rerendered)`,
      ];
    case "no-hook-changes":
      return options.includeAllRenders ? [] : ["(no hook changes)"];
    case "component": {
      if (!line.hookChanged && !line.contextChanged && !options.includeAllRenders) return [];
      const durationSuffix = options.includeRenderDuration
        ? ` (${formatDurationMsInline(line.selfDuration)})`
        : "";
      return [`- ${formatDisplayName(line.displayName)}${durationSuffix}:`];
    }
    case "hook": {
      const ancestorPathText = options.includeHookPath
        ? formatAncestorPath(line.ancestorPath)
        : null;
      const label =
        ancestorPathText == null ? line.hookName : `${line.hookName} (in ${ancestorPathText})`;
      return [
        `${hookIndent}  - hook[${line.hookIndex}] ${label}: ${printChangeSummary(line.changeSummary)}`,
      ];
    }
    case "render-reason":
      return options.includeAllRenders ? [`  ${printRenderReason(line.reason)}`] : [];
    case "context": {
      const providerSuffix = line.providerName == null ? "" : ` (provider ${line.providerName})`;
      return [
        `${hookIndent}  - ${line.contextName}${providerSuffix}: ${printChangeSummary(line.changeSummary)}`,
      ];
    }
    case "field":
      return [
        `${hookIndent}      ${line.path}: ${formatValueForLLM(line.prev)} → ${formatValueForLLM(line.next)}`,
      ];
    case "function-references":
      return [`${hookIndent}      ${line.paths.join(", ")}: references changed`];
    case "source": {
      const lines: string[] = [];
      if (options.includeCallerSource) {
        lines.push(`${hookIndent}    Called at: ${formatHookSource(line.callerSource)}`);
      }
      if (options.includeSource) {
        lines.push(`${hookIndent}    Source: ${formatHookSource(line.source)}`);
      }
      return lines;
    }
  }
}

export function printCommitHistory(
  historyLines: CommitHistoryLines,
  options: CommitHistoryFormatOptions,
): string {
  const { summary } = historyLines;
  return [
    "## Summary",
    `${summary.commitCount} commits, ${summary.renderedComponentCount} components rendered`,
    `${formatDurationMsInline(summary.totalDurationMs)} total render time`,
    // each history line expands to zero or more text lines depending on options
    ...historyLines.lines.flatMap((line) => printLines(line, options)),
  ].join("\n");
}
