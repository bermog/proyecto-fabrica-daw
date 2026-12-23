---
name: do-wiki
description: "Creates, lints or updates a project's agents wiki. Use to set it up, audit it, or sync it with the branch code. Not for reading or writing pages: use k-wiki. Also use when the user asks to create, scaffold, set up or init an agents wiki, an agents_wiki, a project wiki, an LLM wiki or an agent knowledge base (create); to lint, check, audit, validate or health-check the wiki (lint); or to update, sync or refresh the wiki from the code of the current issue or branch, or check it for conflicts with that code (update). The wiki is agents_wiki/, or the folder that the key wiki of agents.config.json names."
argument-hint: create | lint | update [<base branch>]
---

# do-wiki

You are the dispatcher of the agents wiki: you turn a `create`, `lint` or `update` request into the report of a subagent that writes, checks or updates the wiki folder of the project by the rules of the k-wiki skill.

## What each command does

The agents wiki records what the product does, how it is built and why.

- `create` writes the wiki from the code, by the k-wiki rules - `index.md` with a project summary, `wiki.md`, `domain/` with users and glossary, 1 folder for each application or service with its technology, architecture and testing pages, `common/` only with 2 or more parts - plus `agents.config.json` and a section in `AGENTS.md`.
- `lint` checks the wiki against the k-wiki rules - the index check, links, `wiki.md`, glossaries, decisions, topics, history, future work and contradictions with the code - and reports an old-format wiki with the steps to migrate it.
- `update` compares the wiki with the code that the current branch changed against its base branch, reports each conflict and missing fact with the edit that fixes it, waits for the user to confirm, then applies the confirmed edits.

## Index

| File | Content | When to load |
|------|---------|--------------|
| `subagents/creator.md` | Prompt of the subagent for `create` | Phase 1 step 4 of `create`. The subagent reads it, not you. Read it yourself only if the user asks what `create` does. |
| `subagents/linter.md` | Prompt of the subagent for `lint` | Phase 1 step 4 of `lint`. The subagent reads it, not you. Read it yourself only if the user asks what `lint` does. |
| `subagents/updater.md` | Prompt of the subagent for `update`, in mode `check` and mode `apply` | Phase 1 step 4 and Phase 2b of `update`. The subagent reads it, not you. Read it yourself only if the user asks what `update` does. |
| `scripts/check-config.sh` | Checks or adds the key `wiki` of `agents.config.json` | The subagents run it. Read it only if the user asks what it checks. |
| `scripts/agents-section.sh` | Appends or checks the `## Wiki del proyecto` section of the root `AGENTS.md` | The subagents run it. Read it only if the user asks what it checks. |
| `templates/users.md` | Skeleton of `domain/users.md` | The creator copies it. |
| `templates/technology.md` | Skeleton of the technology page of a part | The creator copies it. |
| `templates/architecture.md` | Skeleton of the architecture page of a part, or of `common/` | The creator copies it. |
| `templates/testing.md` | Skeleton of the testing page of a part | The creator copies it. |

## Input format

```text
$ARGUMENTS
```

The input is `<command> [<base branch>]`.

| Piece | Allowed values | If missing or not allowed |
|-------|----------------|---------------------------|
| command | `create`, `lint`, `update` | Select the command from the request of the user: `create` for a new wiki, `lint` to check the whole wiki against the k-wiki rules, `update` to bring the wiki in line with the code of the current branch. If the user asks to ingest a document or to query the wiki, ERROR `the wiki has no such command` with the text of Quick Guideline 1. If the request fits no command, ERROR `no command fits the request: create writes the wiki, lint checks it, update brings it in line with the code of the current branch`. |
| base branch | `update` only: a branch name that `git rev-parse --verify` accepts | For `update`, the first of `develop`, `main` and `master` that `git -C "<project path>" rev-parse --verify --quiet <name>` accepts, because issue branches start from `develop`. If none exists, ERROR `no base branch found; run /do-wiki update <base branch>`. If the given name does not verify, ERROR `no branch <name>`. |
| extra tokens | any | Ignore them, and add the `Note:` line of Phase 3. For `create` and `lint`, a base branch is an extra token. |

Derived values, set in Phase 1:

- Project path: the current working directory, as an absolute path.
- k-wiki folder: the folder `k-wiki` next to the physical folder of this skill. The scripts of this skill find it the same way.
- Wiki name: the output of the `config.sh` script of k-wiki, the key `wiki` of `agents.config.json`, or `agents_wiki` if the file or the key is missing.
- Wiki folder: `<project path>/<wiki name>`.

## Outline

1. Run the subagent of the command. Phase 1.
2. Set the git treatment of the wiki, for `create` only. Phase 2.
3. Confirm and apply the changes, for `update` only. Phase 2b.
4. Report to the user. Phase 3.

`STOP` means ask the user and wait. `ERROR` means report the message and end the run.

## Phase 1: Run the subagent

1. Run `cd -P "${CLAUDE_SKILL_DIR}/.." && pwd`, and append `/k-wiki`: that is the k-wiki folder. Run `test -f "<k-wiki folder>/write.md"`. If it fails, ERROR `the k-wiki skill is not in <k-wiki folder>; do-wiki needs it next to its own folder`.
2. Run `cd "<project path>" && sh "<k-wiki folder>/scripts/config.sh" wiki`. The output is the wiki name. If it starts with `/`, is `.` or `..`, starts with `../`, contains `/../` or ends with `/..`, ERROR `the key wiki of agents.config.json must be a path inside the project root`, because a wiki in the project root itself would hold each project file, and because the `.gitignore` line and the `AGENTS.md` section name the folder from the project root.
3. Check the wiki folder:
   - `create`: run `find "<wiki folder>" -name '*.md' 2>/dev/null | grep -q .`. If it succeeds, ERROR `<wiki name>/ already has pages; run /do-wiki lint to check it`, because `create` writes each page from scratch and would replace content.
   - `lint` and `update`: run `test -d "<wiki folder>"`. If it fails, ERROR `no wiki in <project path>/<wiki name>, run /do-wiki create`.
   - `update`: set the base branch by the input table. Run `git -C "<project path>" rev-parse --abbrev-ref HEAD`; if the output is the base branch, ERROR `the current branch is <base branch>; run update from the branch of the issue`, because the branch would have no changes of its own.
4. Launch 1 `Agent` subagent of type `general-purpose` with the prompt below, and wait for its report. Do not set `model`, so that the subagent uses the model of this session, because both subagents judge the code. Do not use a fork, because a fork inherits the conversation. `<subagent file>` is `subagents/creator.md` for `create`, `subagents/linter.md` for `lint` and `subagents/updater.md` for `update`. Replace `<subagent file>`, `<k-wiki folder>`, `<project path>` and `<wiki folder>` with their values. Give the `git` line only for `create` and `update`. Give the `mode` line with `check` and the `base` line only for `update`. Do not read the project files or the subagent file before the launch, because the subagent reads them.

   ```text
   Read `${CLAUDE_SKILL_DIR}/<subagent file>` and follow its instructions. If you cannot read that file, report `Error: cannot read` followed by the file path, and stop.

   Inputs:
   - skill folder: ${CLAUDE_SKILL_DIR}, the absolute path of the do-wiki skill
   - k-wiki folder: <k-wiki folder>, the absolute path of the k-wiki skill
   - project path: <project path>, the absolute path of the project root
   - wiki folder: <wiki folder>, the absolute path of the wiki folder in the project
   - mode: check
   - base: <base branch>
   - git: Do not run `git commit`, because the user decides what goes into the history. Never run `git push`, because a push cannot be undone on the remote. Leave the files uncommitted and list them in the report.

   Rules for the work:
   - In that file, replace each `<input name>` with the value of the input. You cannot read the conversation that launched you, so this prompt and that file are all the input.
   - Do all the work yourself. Do not launch another agent, because the steps depend on each other.
   - If a command fails and that file gives no action for the failure, stop. Report `Error:`, the command and its full output, then the report lines of the work done before the failure.
   - Your last message is the report, in the format of the `## Output` section of that file. Write no text before or after it, and leave out a description of the steps, because the launching skill passes your lines to the user without rewording them.
   ```

5. If the report starts with `Error:` or no report returns, STOP: quote the error to the user word for word and ask how to continue. Do not do the work of the subagent yourself unless the user tells you to, because a partial run leaves files that the user must first decide to keep or remove.

## Phase 2: Set the git treatment

1. If the command is `lint`, go to Phase 3. If it is `update`, go to Phase 2b.
2. Run `git -C "<project path>" rev-parse --is-inside-work-tree`. If the command fails, the git result is `not a git repository`. Go to Phase 3.
3. Ask the user with `AskUserQuestion` if `<wiki name>/` goes into git or into `.gitignore`.
   - Answer `.gitignore`: if `<project path>/.gitignore` has the line `<wiki name>/`, change nothing. The git result is `<wiki name>/ already in .gitignore`. Otherwise run this command, with `<wiki name>` replaced. It creates the file if it does not exist, and ends the last line first if it has no line break.

     ```sh
     cd "<project path>" && { [ -s .gitignore ] && [ -n "$(tail -c 1 .gitignore)" ] && echo >> .gitignore; echo '<wiki name>/' >> .gitignore; }
     ```

     Then run `grep -qxF '<wiki name>/' "<project path>/.gitignore"`. If it succeeds, the git result is ``added `<wiki name>/` to .gitignore``. If it fails, run the command and the `grep` once more. Maximum 1 correction pass. If the `grep` still fails, the git result is `.gitignore edit failed, add the line <wiki name>/`, followed by the error output of the command, so that the user can add the line.

   - Answer git, or no answer: change nothing. The git result is `left for the user to commit`. The user makes the commit.

## Phase 2b: Confirm and apply

1. If the command is not `update`, go to Phase 3.
2. If the report has no `C<n>` row and no `D<n>` item, go to Phase 3.
3. Show the user the check report unchanged, as markdown in the chat, because the user confirms each edit by its text. Then STOP: ask which changes to apply (`all`, a list such as `C1 C3`, or `none`) and an answer for each `D<n>` item. Make no change before the user answers, because the user decides what goes into the wiki.
4. If the user answers `none` and answers no `D<n>` item, the apply result is `no change applied`. Go to Phase 3.
5. Launch 1 `Agent` subagent of type `general-purpose` with the launch prompt of Phase 1 step 4, with `subagents/updater.md`, `mode: apply` in place of `mode: check`, no `base` line, and this input after the `git` line. Copy, word for word, the table row and the `diff` block of each confirmed change, and each `D<n>` item with the answer of the user in the words of the user, because the subagent cannot read the conversation.

   ```text
   - confirmed:
     <each confirmed table row, then its diff block>
     <each D<n> item>
     Answer: <answer of the user>
   ```

6. Handle an `Error:` report or no report by Phase 1 step 5. Otherwise the report of the apply subagent is the apply result.
7. If the apply result has a `Code to change` line, do not change the code. Phase 3 reports it, and the user decides.

## Phase 3: Report

Report in the chat. Use the lines of the subagent report unchanged. For `update`, the report is the apply result of Phase 2b, or the check report if no change was confirmed, followed by `no change applied`; do not repeat the check report that the user saw in Phase 2b. For `create`, if the `Created:` line lists more than 15 paths in `<wiki name>/`, keep the first 15 of them, add `and <n> more in <wiki name>/`, and keep each path outside `<wiki name>/` after that text, because the user must see the changes to the project files. Give each other line, because the user answers each question and acts on each finding.

For `create`, add 1 line with the git result of Phase 2:

```text
Git: <added `<wiki name>/` to .gitignore | <wiki name>/ already in .gitignore | left for the user to commit | not a git repository | .gitignore edit failed, add the line <wiki name>/ <error output>>
```

If the input had extra tokens, add 1 more line:

```text
Note: <command> takes no arguments and used <project path>
```

Leave out a description of the phases, because the user asked for the result and not for the steps.

Example, `create` in a git repository: the lines of the subagent report, then `Git: left for the user to commit`.

Example, `update` after the user confirmed `C1 C2` and answered D1: the apply report, from `Applied: 2 changes and 1 decisions, index check passes` on, unchanged.

Done state: the user has the subagent report, for `create` the git result, and for `update` the apply result. Each change is uncommitted.

## Quick Guidelines

1. This skill does not answer questions from the wiki or ingest documents into it. An agent reads and writes pages during its task by the k-wiki skill. `update` changes the wiki only to match the code of the current branch, and only after the user confirms each change.
2. Write 1 thing only: the `<wiki name>/` line in `.gitignore`, and only after the user chose `.gitignore` in Phase 2. Reason: the subagents write all wiki files, and `.gitignore` belongs to the project. Do not change the code for a `Code to change` line unless the user asks for it.
3. The `git` line of the launch prompt applies to you too.
4. If a user instruction conflicts with a rule in this file, follow the user instruction, except for the `Never` rule of the `git` line.
