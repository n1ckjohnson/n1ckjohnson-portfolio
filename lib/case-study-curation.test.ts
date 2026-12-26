import { test } from "node:test";
import assert from "node:assert/strict";
import { CASE_CURATION } from "../content/case-study-curation.ts";
import { projects } from "../content/projects.ts";

const live = projects.filter((project) => project.status !== "archived");

test("every public case study has a curation entry, and every entry a project", () => {
  const slugs = new Set(live.map((project) => project.slug));
  for (const project of live) assert.ok(CASE_CURATION[project.slug], `${project.slug}: no curation entry`);
  for (const slug of Object.keys(CASE_CURATION)) assert.ok(slugs.has(slug), `${slug}: no such public project`);
});

test("every note is an exact sentence from its own project's record", () => {
  for (const project of live) {
    const record = new Set([...project.decisions, ...project.outcome]);
    for (const note of CASE_CURATION[project.slug].notes) {
      assert.ok(record.has(note), `${project.slug}: "${note}" is not in its decisions or outcome`);
    }
  }
});

test("the source record keeps its full copy", () => {
  for (const project of live) {
    assert.ok(project.summary && project.opening && project.flow, `${project.slug}: copy missing`);
    assert.ok(project.decisions.length > 0 && project.outcome.length > 0, `${project.slug}: decisions or outcome missing`);
  }
});
