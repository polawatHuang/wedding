---
name: to-tickets
description: Break a plan, spec, or the current conversation into a set of tracer-bullet tickets, each declaring its blocking edges, published to the configured tracker (edges as text in one file per ticket locally, or native blocking links on a real tracker).
disable-model-invocation: true
---

# To Tickets

Break a plan, spec, or conversation into a set of **tickets**: tracer-bullet vertical slices, each declaring the tickets that **block** it.

The issue tracker and triage label vocabulary should have been provided to you. If not, tell the user to run `/setup-matt-pocock-skills`.

## Process

### 1. Gather context

Work from whatever is already in the conversation context. If the user passes a reference (a spec path, an issue number or URL) as an argument, fetch it and read its full body and comments.

### 2. Explore the codebase (optional)

If you have not already explored the codebase, do so to understand the current state of the code. Ticket titles and descriptions should use the project's domain glossary vocabulary, and respect ADRs in the area you're touching.

Look for opportunities to prefactor the code to make the implementation easier. "Make the change easy, then make the easy change."

### 3. Draft vertical slices

Break the work into **tracer bullet** tickets.

<vertical-slice-rules>

- Each slice cuts a narrow but COMPLETE path through every layer (schema, API, UI, tests): vertical, NOT a horizontal slice of one layer
- A completed slice is demoable or verifiable on its own
- Each slice is sized to fit in a single fresh context window
- Any prefactoring should be done first

</vertical-slice-rules>

Give each ticket its **blocking edges**: the other tickets that must complete before it can start. A ticket with no blockers can start immediately.

Give each acceptance criterion the **seam** it is checked at, written after it: `(unit)`, `(API test)`, `(e2e)` or `(manual)`. Pick by the usual rule: the behaviour of an endpoint → `API test`; what a user sees or does on a screen → `e2e`; a pure function → `unit`; something no test can check (a document, a CI run on another host) → `manual`.

**Wide refactors are the exception to vertical slicing.** A **wide refactor** is one mechanical change (rename a column, retype a shared symbol) whose **blast radius** fans across the whole codebase, so a single edit breaks thousands of call sites at once and no vertical slice can land green. Don't force it into a tracer bullet; sequence it as **expand–contract**. First expand: add the new form beside the old so nothing breaks. Then migrate the call sites over in batches sized by blast radius (per package, per directory), each batch its own ticket blocked by the expand, keeping CI green batch to batch because the old form still exists. Finally contract: delete the old form once no caller remains, in a ticket blocked by every migrate batch. When even the batches can't stay green alone, keep the sequence but let them share an integration branch that all block a final integrate-and-verify ticket; green is promised only there.

### 4. Quiz the user

Present the proposed breakdown as a numbered list. For each ticket, show:

- **Title**: short descriptive name
- **Blocked by**: which other tickets (if any) must complete first
- **What it delivers**: the end-to-end behaviour this ticket makes work
- **Seams to look at**: only the criteria whose seam is a real decision, each with one line on what the seam catches and what it misses: a seam the project has no example of yet, a criterion checked by hand, a test that needs a mock, a seam other than the usual rule gives, or something deliberately left untested. Leave the item out when there is none; criteria that follow the rule are not listed.
- **Open questions**: what the spec leaves open for this ticket, each with a recommended answer.

Ask the user:

- Does the granularity feel right? (too coarse / too fine)
- Are the blocking edges correct: does each ticket only depend on tickets that genuinely gate it?
- Should any tickets be merged or split further?
- Do the recommended answers to the open questions stand?

Iterate until the user approves the breakdown. Approving it confirms every criterion's seam, listed or not, so the agent that implements a ticket starts testing without asking again; the user names only the seams they want changed.

### 5. Publish the tickets to the configured tracker

Publish the approved tickets. **How** depends on the tracker `/setup-matt-pocock-skills` configured; the tickets are the same either way, only the shape of the blocking edges changes:

- **Local files** → write one file per ticket under `docs/changes/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01` in dependency order (blockers first). Use the per-ticket file template below: one ticket per file, never a single combined file. `npm run tickets:flow` reads these lines, so keep their shape:
  - `**Blocked by:**` starts with the two-digit numbers of the blocking tickets (`02, 05`). A note on why goes in parentheses after the numbers (`02, 05 (both change the login page)`); numbers inside the parentheses are not read as blockers.
  - A ticket with no blockers says `None (can start immediately)`. Before the `(`, the word "none" means no blockers. Write every number; a range such as `01–18` is refused, and so are two tickets with the same number.
  - `**Touches:**` lists what the ticket changes, so the frontier can be split into tickets that run in parallel and tickets that must wait: the feature, Prisma schema, contracts module, screens and i18n namespace, plus every shared file it adds to (a section of AGENTS.md, the router list in `app.ts`, `tabPages`, `resources.ts`, contracts `index.ts`). Follow it with one sentence naming the tickets it can run in parallel with. Two tickets that touch the same screen or shared file do not run in parallel; give one a blocking edge on the other and say so in the note.
  - After writing the files, run `npm run tickets:flow` and check that `docs/changes/<feature-slug>/FLOW.md` draws the arrows you intended and lists the tickets you expect under "Can start now". Commit `FLOW.md` with the tickets.
- **A real issue tracker (GitHub, Linear, …)** → publish one issue per ticket in dependency order (blockers first) so each ticket's blocking edges can reference real identifiers. Use the platform's native blocking relationship where it has one; otherwise set each ticket's "Blocked by" to the blocking issues. If the source was an existing issue, make each ticket its sub-issue (tracker doc's operation). Apply the `ready-for-agent` triage label unless instructed otherwise; the tickets are agent-grabbable by construction.

Work the **frontier**: any ticket whose blockers are all done. For a purely linear chain that means top to bottom.

Do NOT close or modify any parent issue.

<local-ticket-template>

# <NN>: <Ticket title>

**What to build:** the end-to-end behaviour this ticket makes work, from the user's perspective, not a layer-by-layer implementation list.

**Blocked by:** the numbers of the tickets that gate this one, with an optional note in parentheses after them, or "None (can start immediately)".

**Status:** ready-for-agent

**Touches:**

- **<area>:** what this ticket changes there (feature, schema, contracts, screens, i18n namespace, shared files)

Can run in parallel with <NN>, <NN>.

**Decided:** the answers the user approved to this ticket's open questions, one bullet each (omit the line when there were none).

**Acceptance criteria:**

- [ ] Acceptance criterion 1 (API test)
- [ ] Acceptance criterion 2 (e2e)

</local-ticket-template>

<issue-template>

## Parent

A reference to the parent issue on the tracker (if the source was an existing issue, otherwise omit this section).

## What to build

The end-to-end behaviour this ticket makes work, from the user's perspective, not layer-by-layer implementation.

## Decided

The answers the user approved to this ticket's open questions (omit this section when there were none).

## Acceptance criteria

- [ ] Criterion 1 (API test)
- [ ] Criterion 2 (e2e)

## Blocked by

- A reference to each blocking ticket, or "None (can start immediately)". Omit this section when blockers were set as native edges.

</issue-template>

In either form, avoid specific file paths or code snippets: they go stale fast. Exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, schema, type shape), inline it and note briefly that it came from a prototype. Trim to the decision-rich parts, not a working demo, just the important bits.
