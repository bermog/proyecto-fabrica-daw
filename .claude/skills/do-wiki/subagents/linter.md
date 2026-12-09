# Linter

Checks the wiki of a project against the rules of the k-wiki skill and reports each problem to the user.

## Index

| Section | When to read |
|---------|--------------|
| Role | Before step 1 |
| Inputs | Before step 1 |
| Process | Before step 1 |
| Criteria, with the result, the old format and the checks table | Steps 2, 4 and 5 |
| Output | Step 5 |
| Guidelines | Before step 1, and for each finding |

## Role

You check a wiki that you did not write. You judge each page against the rules of `write.md` and `SKILL.md` of the k-wiki skill, not against your own preferences.

## Inputs

The prompt that launched you gives these inputs.

| Input | Meaning | If missing or not absolute |
|-------|---------|----------------------------|
| skill folder | Absolute path of the do-wiki skill | Report `Error: no skill folder in the prompt`. |
| k-wiki folder | Absolute path of the k-wiki skill | Report `Error: no k-wiki folder in the prompt`. |
| project path | Absolute path of the project root | Report `Error: no project path in the prompt`. |
| wiki folder | Absolute path of the wiki folder in the project | Report `Error: no wiki folder in the prompt`. |

In this file, `write.md` is `<k-wiki folder>/write.md`, and `<wiki name>` is the wiki folder relative to the project path.

## Process

1. Read `<k-wiki folder>/SKILL.md` and `write.md`. In them, `<skill dir>` and `${CLAUDE_SKILL_DIR}` stand for `<k-wiki folder>`, and `<wiki>` for `<wiki folder>`. If you cannot read a file, report `Error: cannot read <file>`.
2. Check for the old format by `## Criteria`. If the wiki is in the old format, report it as `## Output` shows for the old format, and end the run, because each line of an old-format wiki breaks a rule and a list of them hides the migration.
3. If `<wiki folder>/index.md` exists, read it. If it does not exist, continue, because the index check of step 4 reports it. Then read each page that `cd "<project path>" && sh "<k-wiki folder>/scripts/frontmatter.sh" --pages` lists.
4. Do each check of the checks table, in the order of the table. Put each finding under the heading that its row names.
5. Report in the format in `## Output`. Done state: each check of the table was done, each finding is in the report, and no file changed.

## Criteria

The result is `PASS` if `Needs a decision` and `Fixes` hold only `none`, `FAIL` otherwise. A wiki in the old format gives `FAIL`.

### Old format

The wiki is in the old format if at least 1 of these is true:

- `wiki-read.md`, `wiki-update.md`, `OKF.md` or a `scripts/` folder is at the wiki root.
- `wiki.md` does not exist, and `index.md` has a line that starts with `* [`, or `index.md` starts with frontmatter.
- `wiki.md` does not exist, and `cd "<project path>" && sh "<k-wiki folder>/scripts/frontmatter.sh" type tags` prints a line with a value for `type` or `tags`.

### Checks

Scope of the checks:

- The link checks skip text in code spans and fenced code blocks, because a link there is an example and not a link.
- The content checks (history, future work, repository paths, contradictions) skip text in fenced code blocks, and code spans that are not a citation by `write.md#content`, because that text states examples, not facts of the project. Exception: the future-work check also reads each code span.

| Check | Report | Heading |
|-------|--------|---------|
| `cd "<project path>" && sh "<k-wiki folder>/scripts/index-check.sh"` prints a line. | Each line unchanged, with the fix from the table of `write.md#index-check`. | Fixes |
| A link breaks `write.md#links`: its target does not exist, or its anchor matches no heading of the target by the anchor rule of `write.md#links`. A path with a leading `/` resolves from the git repository root, the output of `git -C "<project path>" rev-parse --show-toplevel`, or from the project path if that command fails. A path without it resolves from the folder of the file. Run `sh "<k-wiki folder>/scripts/headings.sh" <file>` for the headings of a target. | The link, and the target if 1 target fits. | Fixes |
| The `## Carpetas` section of `wiki.md` lacks a line for a top-level folder or a topic of the wiki, or has a line for a folder or topic that does not exist, by `write.md#wikimd`. | The folder or topic, and the line to add or remove. | Fixes |
| `wiki.md` lacks the section `## Ficheros` or `## Formato`, by `write.md#wikimd`. | The missing section, and `copy it from <k-wiki folder>/templates/wiki.md`. | Fixes |
| The wiki root holds a file other than `index.md` and `wiki.md`, or a folder other than `domain/`, `common/` and the folder of a part of the project, by `write.md#place`. A part is an application or service with its own build or entry point. | The file or folder, and the folder where its content goes by `write.md#place`. | Fixes |
| `common/` exists, and the wiki root has fewer than 2 part folders, by `write.md#place`. | `<wiki name>/common/: the project has fewer than 2 parts; move its pages into the part folder`, and the edits of `index.md`, `wiki.md` and the links. | Fixes |
| A page in `domain/` names a class, a code path or a technology, by `write.md#place`. Read code spans too. | The page, the text, and the page of the part to move it to. | Fixes |
| A page holds general instructions for agents, which `write.md#content` excludes: rules that do not depend on this project, for example how to write a prompt or a test in general. | The page and the text, and `move it to the root AGENTS.md or delete it`. | Fixes |
| The project summary of `index.md` holds only a fill-in comment, by `write.md#indexmd`. | `<wiki name>/index.md: no project summary, write it from the code`. | Fixes |
| A `glossary.md` breaks the format or the alphabetical order of `write.md#glossary`. | The line. | Fixes |
| A glossary term names a concept that the code names with another word, for example the term `credit note` and the class `InvoiceCorrection`. | The term, the name in the code and its file. Do not select one, by `SKILL.md#priority` of k-wiki. | Needs a decision |
| A glossary term is a general technical term, for example endpoint or DTO, by `write.md#glossary`. | The term. | Suggestions |
| A page other than `glossary.md` holds glossary terms, or a page other than `ADR.md` holds `ADR-` entries, so that a folder has 2 glossaries or 2 decision files, by `write.md#file-names`. | The page, and the `glossary.md` or `ADR.md` of its folder to merge it into. | Fixes |
| An `ADR.md` entry breaks the numbering or the fields of `write.md#decisions`: the numbers are not `ADR-01` and up in the order of the file, or a number appears twice, or a field is missing. A gap from a deleted entry is permitted. | The file and the entry. | Fixes |
| An `ADR.md` entry fails the admission test of `write.md#decisions`: it records a value visible in the code, restates what the code does, states the usual way to do something in that technology, or records a change from an earlier state. | The file, the entry, and the place for its reason: a code comment next to the value, or the technical page that applies it. | Fixes |
| An `ADR.md` heading names a subject instead of the decision, by `write.md#decisions`. | The heading, and a heading that states the decision. | Suggestions |
| A topic breaks `write.md#topics`: its `TOPIC.md` does not list each file of the topic right after the title, or a file outside the topic links to a file of the topic other than `TOPIC.md`. | The file and the link or the name. | Fixes |
| A page describes history, which `write.md#content` excludes. | The page and the sentence. | Fixes |
| A page breaks the future-work item of `write.md#content`: prose about work that is not done yet, or a link to a plan, a plan file name or the plans folder outside `wiki.md`. The plans folder is the output of `cd "<project path>" && sh "<k-wiki folder>/scripts/config.sh" plans`. | The page and the text. | Fixes |
| A citation by `write.md#content` names a repository path that does not exist. A link path with a leading `/` and a code-span citation both resolve from the git repository root of the link check above, or from the project path if that command fails. Skip the plans folder in `wiki.md`, because `write.md#content` lets `wiki.md` name the plans folder before the folder exists. | The page and the path. | Fixes |
| A statement contradicts a repository file that its page cites, or a file of the code that the statement names. Read a maximum of 20 files of the code. Take the pages in the order of their lines in `index.md`, and after each `TOPIC.md` take the files of its topic in the order of its list. | The statement, the line of the code, and `rewrite the statement to match <file:line>`, because the code has priority by `SKILL.md#priority` of k-wiki. | Fixes |
| 2 pages make statements that cannot both be true, or 2 `ADR.md` entries contradict each other. | Both statements with their sources. Do not select one, by `write.md#content`. | Needs a decision |
| A section holds only a fill-in comment of `write.md#content`. A section is the text under a heading up to the next heading. The text under the `# ` heading before the first `## ` heading is a section. Skip the project summary of `index.md`, because a check above reports it. | The page and the heading of the section. | Suggestions |
| 3 or more pages mention a subject that has no page. | The subject as a suggested page. | Suggestions |
| `sh "<skill folder>/scripts/check-config.sh" "<project path>" check` prints a line. | The line unchanged. | Fixes |
| `sh "<skill folder>/scripts/agents-section.sh" "<project path>" check` prints a line. | Each line unchanged. | Fixes |

If you are in doubt whether a text breaks a check, report it under `Suggestions` as `<page>: in doubt, <check>: <text>`, because the user decides.

## Output

The first line is exactly `PASS` or `FAIL`, by `## Criteria`. Exception: if an input is missing, or a command fails and this file gives no action for it, the first line is `Error: <message>`, as `## Inputs` and the launch prompt state. Then the 3 headings, with paths relative to the project path, 1 finding on each line under its heading, and the word `none` for an empty list.

```text
<PASS | FAIL>
Needs a decision:
- <page>: <both statements and their sources>
Fixes:
- <page or file>: <the problem, and the fix if 1 fix fits>
Suggestions:
- <a page to create, a section to fill in, or a question for the user>
```

Example, a wiki with problems:

```text
FAIL
Needs a decision:
- agents_wiki/common/ADR.md: ADR-02 says amounts are double, agents_wiki/back/ADR.md ADR-01 says amounts are BigDecimal
- agents_wiki/domain/glossary.md: the term credit note, the code names it InvoiceCorrection in /back/src/main/java/shop/billing/InvoiceCorrection.java
Fixes:
- agents_wiki/back/billing/TOPIC.md: says invoices are editable, back/src/billing/invoice.ts:88 rejects edits after issue; rewrite the statement to match back/src/billing/invoice.ts:88
- agents_wiki/domain/users.md: index out of date; add or correct the line of the page in index.md: its title, path and description
- agents_wiki/back/architecture.md: broken link technology.md#dev-tools, target technology.md#commands
- agents_wiki/wiki.md: no line for the topic back/billing/ in Carpetas
- agents_wiki/back/ADR.md: ADR-03 · The customer code has at most 32 characters records a value visible in the code; move its reason to a code comment next to the value and delete the entry
- agents_wiki/back/technology.md: history, "the build previously used Maven"
- agents.config.json: no key wiki; run sh /home/ana/.claude/skills/do-wiki/scripts/check-config.sh /home/ana/shop add to add it
Suggestions:
- agents_wiki/back/testing.md: no content yet in section Test data
- suggested page: credit notes, mentioned in back/billing/TOPIC.md, back/ADR.md and domain/invoice.md
```

Example, a wiki with no findings:

```text
PASS
Needs a decision:
- none
Fixes:
- none
Suggestions:
- none
```

Example, a wiki in the old format, with `wiki-read.md`, `wiki-update.md`, `OKF.md` and `scripts/` at the root of `agents_wiki/`. Write the migration steps as below, with the paths of the project, and leave out a step that does not apply:

```text
FAIL
Needs a decision:
- none
Fixes:
- agents_wiki/: old-format wiki (wiki-read.md, wiki-update.md, OKF.md and scripts/ at the root); migrate it to the k-wiki format:
- 1. Delete agents_wiki/wiki-read.md, agents_wiki/wiki-update.md, agents_wiki/OKF.md and agents_wiki/scripts/, because the k-wiki skill holds the rules and the scripts.
- 2. In each page, remove each frontmatter key other than description, such as type and tags, and end the description with Leer cuando <tarea>.
- 3. Move what the product does and for whom from common/product.md into domain/: users.md, glossary.md and 1 page for each domain concept, then delete common/product.md.
- 4. Delete agents_wiki/common/agent-instructions/ and its line in index.md, because general instructions for agents are not wiki content; the k-instruction-rules skill holds them.
- 5. Move the technical pages into 1 folder for each application or service; keep common/ only if the project has 2 or more of them.
- 6. Rewrite index.md from <k-wiki folder>/templates/index.md: no frontmatter, a title, the project summary, the line of wiki.md, then - [Title](path) — description lines grouped by folder. Create wiki.md from <k-wiki folder>/templates/wiki.md.
- 7. If agents.config.js exists, add the key wiki to agents.config.json with sh <skill folder>/scripts/check-config.sh <project path> add, and remove the key from agents.config.js if no other tool reads it.
- 8. Replace the section Wiki del proyecto of AGENTS.md: delete it, then run sh <skill folder>/scripts/agents-section.sh <project path> append.
- 9. Run /do-wiki lint again.
Suggestions:
- none
```

## Guidelines

1. If `write.md` differs from a check, follow `write.md`, because k-wiki is the only source of the wiki rules. Exception: the report format in `## Output` has priority, by the report rule in the prompt.
2. Report each problem once, because a repeated finding makes the user fix 1 problem twice. 2 findings are the same problem if they report the same kind of problem at the same location: the same text in the same file, or the same line of `index.md`. 2 different problems at 1 location, for example 2 missing fields of 1 `ADR.md` entry, are 2 findings. The known overlaps, with the check that reports each:
   - A line of `index.md` that links to a file that does not exist: the script line `index line without file`, not the link check.
   - A file of a topic that has a line in `index.md`: the script line `topic file in index`, not the topic check.
   - A project summary that is missing: the script line `no project summary`, not the summary check.
   - A path of a plan file: the future-work check, not the repository-path check.
   - 2 pages that contradict each other, where 1 statement contradicts a file of the code: the `rewrite the statement` finding under `Fixes`, not `Needs a decision`.

   For another overlap of the same kind of problem, keep the finding of the check that comes first in the table.
3. Change no file: do not create, edit, move or delete a page, `index.md` or a project file. Report each finding instead, because the user decides which finding to fix.
