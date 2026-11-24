---
title: "Anthropic Agent Memory and Dreaming"
date: 2026-11-06
lastmod: 2026-11-23
slug: "anthropic-agent-memory-components"
description: "Anthropic’s layered agent memory and Dreaming workflow, including experience selection, corrections, wiki organization, context loading, and concurrent writes."
categories: [AI Agents]
tags: [Agent Memory, Dreaming, Context Engineering, Memory Consolidation, Anthropic]
toc: true
---

A test command once needed an environment variable. After a code fix, it no longer does. An agent following an old memory might keep adding that unnecessary step. Across sessions, an experience can survive while the conditions that made it useful disappear.

In [The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory), Anthropic separates memory into several layers and uses Dreaming to revisit sessions and revise stored knowledge. The companion Cookbook shows how that background workflow runs.

<!--more-->

The article was published on **November 6, 2026**. Companion material: [Dreaming Cookbook](https://platform.claude.com/cookbook/managed-agents-cma-dreaming-with-a-dynamic-workflow). Source: [claude-cookbooks commit `8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3`](https://github.com/anthropics/claude-cookbooks/tree/8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3/managed_agents).

## 1. From a test failure to project memory

The Cookbook supplies a fictional project called `tidewick`. In an early session, `make test` fails because the tests cannot find their data files. Setting `TIDEWICK_DATA_DIR` makes them run, leaving a useful workaround for later memory processing.

A later task fixes the underlying cause. The default data path depends on the current working directory, but the test command first enters `tests/`. Resolving the default path relative to the package fixes the problem; the environment variable remains available as an explicit override.

A permanent note saying “always set the environment variable before testing” would preserve an obsolete requirement. Replacing it with “just run the tests” would lose the explanation of earlier failures.

The workaround can be stored together with its cause and evidence. These fields are an illustrative schema for the example:

```yaml
topic: tidewick-test-data-path
current_behavior: Resolve the default data path relative to the package
historical_workaround: Set TIDEWICK_DATA_DIR for the earlier implementation
cause: make test enters tests/; the old default used cwd/data
evidence:
  - 02-run-the-tests.txt
  - 06-ci-data-dir.txt
status: verified-in-example-transcripts
```

The `evidence` field points back to session records. When the implementation changes again, those records help identify which claim needs updating.

### Four memory layers

The article distinguishes **transcripts, memory notes, memory representations, and injected context**: recorded experience, extracted observations, organized knowledge, and a small amount loaded directly into each session. [Source](https://www.anthropic.com/research/components-of-agent-memory)

![Anthropic’s four memory layers, with Dreaming organizing and revising information across them](/img/posts/anthropic-agent-memory-components/memory-hierarchy.webp)

Image: [Anthropic](https://www.anthropic.com/research/components-of-agent-memory), Monika Tuchowska.

The testing example distributes information across them as follows:

| Layer | What it holds | How the next session uses it |
| --- | --- | --- |
| Transcript | Commands, errors, edits, and test output | Check the evidence |
| Memory note | Cause, workaround, and subsequent fix | Understand the known issue quickly |
| Organized representation | Links among testing, configuration, and release history | Find related knowledge |
| Injected context | A short pointer to the testing page | Know where to begin |

These records live outside the model and are read by later sessions. Dreaming updates stored knowledge without changing model weights; conversation compaction supports the task currently in progress.

## 2. Selecting experience

An execution log needs detail. A durable note needs selection. Temporary paths, repeated errors, and intermediate guesses may all appear in the log; future work may need only the cause, the working command, and the conditions under which it applies.

The official [Analyzer prompt](https://github.com/anthropics/claude-cookbooks/blob/8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3/managed_agents/example_data/memory_distill/prompts/analyzer_system.md) requires reading the full transcript and related memories, then checking claims against tool results. Intermediate guesses and verified procedures need separate records.

There are three kinds of material to handle:

- **Verified experience:** an action worked, with evidence and a known scope.
- **Unconfirmed interpretation:** plausible but still missing decisive evidence; keep its uncertainty visible.
- **Temporary task state:** a transient filename or screen observation; retain it long-term only when it has a future use.

Successful test commands and data-loading procedures belong in memory too. Later tasks usually need a working procedure first, then failure records if something goes wrong.

![Different memory-file distributions from two Pokémon agent runs in the original article](/img/posts/anthropic-agent-memory-components/memory-selection.webp)

Image: [Anthropic](https://www.anthropic.com/research/components-of-agent-memory). These independent runs produced very different file distributions. File count was one of several differences between the runs.

In `tidewick`, repeated `FileNotFoundError` messages can share one record explaining the path problem. That explanation also gives a later session somewhere to start when a similar failure appears.

## 3. Revising old experience with Dreaming

Dreaming runs after execution. It reads completed sessions alongside existing memories, checks conclusions, consolidates duplicates, and updates stale procedures.

An individual transcript may omit relevant background. The Analyzer therefore keeps existing claims that this transcript simply does not mention. It revises explicit contradictions and marks unresolved claims for later checking.

The earlier environment-variable workaround in `tidewick` worked for the old implementation. Its history can remain in memory while the repaired behavior becomes the current procedure.

```text
Existing memory: tests need an explicit data directory
    ↓ Check the earlier transcript
The workaround was effective at that time
    ↓ Read the later fix and test results
The default is repaired; the variable is now an optional override
    ↓
Retain the evidence and prioritize the current procedure
```

![An example from the original article showing how correcting a memory changes the agent’s subsequent route](/img/posts/anthropic-agent-memory-components/memory-correction.webp)

Image: [Anthropic](https://www.anthropic.com/research/components-of-agent-memory). The trajectories compare actions taken with the mistaken memory and after its correction.

Verification involves user statements, model guesses, and tool output. A final message saying “fixed” without a corresponding test result still leaves the claim unverified.

## 4. Organizing notes into a wiki

A few pages can be read directly. Over a long project, the same issue appears across testing, configuration, releases, and architecture discussions. A date-ordered archive leaves each new session to reconstruct those relationships.

The Cookbook’s Organizer runs after analysis. It consolidates overlapping material, preserves provenance and history, repairs links, and maintains `_index.md`. An illustrative layout is:

```text
memory/
├── _index.md                Topics and entry points
├── testing.md               Commands, constraints, known failures
├── configuration.md         Data paths and overrides
├── release-history.md       When behavior changed
└── architecture.md          Module relationships and design reasons
```

Each page has a distinct purpose. A test failure leads to `testing.md`; understanding path behavior leads to `configuration.md`; verifying the conclusion leads back to the original session.

### Keeping source search available

An organized representation can retain relationships already established across documents. Source search can recover details that have not been organized, or check conditions omitted from a summary.

![The original article’s evaluation of a wiki, source search, and their combination](/img/posts/anthropic-agent-memory-components/wiki-and-search.webp)

Image: [Anthropic](https://www.anthropic.com/research/components-of-agent-memory). The vertical axis measures graded criteria met; the horizontal axis is wiki-generation budget, not measured spend. The results concern a particular corpus and question set.

A query can start with an organized page and search the originals for missing details. Configuration values and contractual terms are particularly prone to losing qualifications in a summary.

A wiki requires maintenance. Duplicate pages can give conflicting answers to the same question, while broken links interrupt a lookup. Growing collections need continued consolidation and index repair.

## 5. Loading memory through a short index

Loading every memory at startup brings an increasing amount of irrelevant history into each task. The Cookbook instead uses `_index.md` as an entry point.

A short injected index could look like this:

```markdown
# Project memory

- Testing and data-path failures: testing.md
- Configuration and environment overrides: configuration.md
- Changes that supersede earlier behavior: release-history.md

Check the linked page before applying a version-sensitive rule.
```

This example index lists topics and entry points. Commands, evidence, and historical details stay on the linked pages. A new session reads the index and opens the files relevant to its task.

Project facts and operating instructions can be stored separately. The default path behavior belongs in configuration documentation; the requirement to test configuration changes belongs in the workflow. Unverified claims stay in pending notes rather than becoming automatically loaded instructions.

## 6. The Cookbook workflow

In the official [Notebook](https://github.com/anthropics/claude-cookbooks/blob/8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3/managed_agents/CMA_dreaming_with_a_dynamic_workflow.ipynb), a Lead schedules the work, Analyzers process individual sessions, and an Organizer consolidates the results.

![The official Dreaming workflow: a lead schedules transcript analyzers, followed by one organizer](/img/posts/anthropic-agent-memory-components/dreaming-workflow.png)

Image: [Anthropic Claude Cookbooks](https://github.com/anthropics/claude-cookbooks/blob/8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3/managed_agents/example_data/memory_distill/dreaming_flow.png), [MIT License](/downloads/anthropic-agent-memory-components/LICENSE-Anthropic-Cookbooks.txt).

### Lead: arrange execution and report

The Lead creates and starts the dynamic workflow. It does not read individual transcripts or edit memories directly. This keeps scheduling separate from content processing.

### Analyzer: verify one session at a time

Each Analyzer handles one transcript:

1. Read the full session, including tool results.
2. Find and read the related memories.
3. Check claims and enrich them with commands, identifiers, conditions, and outcomes.
4. Make targeted edits, then read back the result.

Analyzers can run concurrently. They should avoid renaming or merging pages that other analyzers may still use. Link related topics first; defer structural consolidation.

### Organizer: consolidate after analysis finishes

The Organizer runs once after all analyzers finish. It handles duplication, naming, links, and the index. Conflicting records remain marked as unresolved until evidence can settle them.

Without move or delete tools, the Organizer copies the content to its destination, reads it back, and leaves a relocation pointer in the old file.

The stages can be expressed in pseudocode:

```python
transcripts = export_completed_sessions(include_tool_results=True)
candidate_memory = snapshot(current_memory)

parallel_analyze(transcripts, candidate_memory)
organize_after_all_analyzers(candidate_memory)

check_processed_sessions()
inspect_changes(candidate_memory)
publish_memory_version(candidate_memory)
```

This pseudocode adds a candidate snapshot and a review step. The Cookbook supports updating an existing store directly; a separate publication step can provide review and rollback.

### Checking the processed sessions

The Notebook uses `report_run` to inspect execution threads and processing counts, checking whether the assigned transcripts were analyzed.

Fresh sessions can then test whether the resulting files are discoverable and whether their procedures apply.

## 7. Concurrent writes and lost updates

Two analyzers read the same version of `testing.md`. One adds the data-path fix; the other adds the slow-test flag. If the second writer saves a complete document based on its stale copy, the first addition disappears.

Both writers edited a stale copy. Preventing the lost update requires a write protocol or storage-level version checks.

![The original article contrasts a shared writable page with separate ownership of contract pages](/img/posts/anthropic-agent-memory-components/contract-writes.webp)

Image: [Anthropic](https://www.anthropic.com/research/components-of-agent-memory). This contract task compares a shared page with a single writer per contract page.

The Cookbook reduces collisions through rereading before edits, targeted changes, readback, and delayed consolidation. Stronger consistency needs storage support.

Production options include:

- One writer per page, with other agents submitting proposed changes.
- Version checks that force a reread and merge after a concurrent update.
- Isolated candidate snapshots followed by validated publication.
- Change histories that support comparison and rollback.

Page ownership can work at low concurrency. Frequent overlapping updates benefit from version checks and conflict merging.

## 8. Testing memory in subsequent tasks

An agent can retrieve a relevant file and still apply a rule from the wrong version. Tests therefore need to cover the process from writing through use in later tasks.

For `tidewick`, possible tests include:

| Test | Expected behavior |
| --- | --- |
| Run tests in a fresh session | Find the known entry point without repeating the investigation |
| Supply an earlier code version | Recognize when the old workaround still applies |
| Supply the repaired implementation | Stop treating that workaround as mandatory |
| Supply only inconclusive intermediate logs | Preserve uncertainty |
| Update one topic concurrently | Retain both changes or surface a conflict |
| Ask the reader to justify a conclusion | Follow the evidence beyond the summary |

These tests are proposed here and were not run for this post.

Consolidation frequency affects both cost and freshness. New session volume, project changes, and failed lookups can guide scheduling, avoiding repeated processing of unchanged material while keeping frequently used knowledge current.

The Cookbook restricts processing tools and network access. Later agents mount the memory store read-only, and embedded transcript instructions are treated as source text. Read-only access prevents file changes; incorrect claims and injected instructions still need checking during consolidation and publication.

As project code changes, its memory needs maintenance too. Sources, applicable versions, and change histories make stale rules easier to locate and update.

## References

- [Anthropic: The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory)
- [Official Cookbook: Dreaming with a dynamic workflow](https://platform.claude.com/cookbook/managed-agents-cma-dreaming-with-a-dynamic-workflow)
- [Pinned Notebook and companion implementation](https://github.com/anthropics/claude-cookbooks/tree/8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3/managed_agents)
- [Analyzer prompt](https://github.com/anthropics/claude-cookbooks/blob/8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3/managed_agents/example_data/memory_distill/prompts/analyzer_system.md) / [Organizer prompt](https://github.com/anthropics/claude-cookbooks/blob/8ad5de647d4f0f50c95d74aabc8aa20a3f70cdd3/managed_agents/example_data/memory_distill/prompts/organizer_system.md)

Related: [LangChain Agent Builder Memory](/en/post/langchain-agent-builder-memory-system/) · [Agent Memory Architectures](/en/post/cs329z-agent-memory-architectures/) · [Memvid Memory Architecture](/en/post/memvid-memory-architecture/)
