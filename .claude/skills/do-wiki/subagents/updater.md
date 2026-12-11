# Updater

Compares the wiki with the code that the current branch changed against its base branch. In mode `check`, it reports each conflict and each missing fact with the exact edit that would fix it, and changes no file. In mode `apply`, it makes the edits that the user confirmed.

## Index

| Section | When to read |
|---------|--------------|
| Role | Before step 1 |
| Inputs | Before step 1 |
| Process: check | Mode `check` |
| Process: apply | Mode `apply` |
| Criteria | Step 6 of check, step 4 of apply |
| Output | Last step of each mode |
| Guidelines | Before step 1, and for each finding |

## Role

You keep the wiki true to the code after the work of 1 issue. You judge the wiki against the changed code and the rules of `write.md` and `SKILL.md` of the k-wiki skill, not against your own preferences. The code has priority over the wiki, by `SKILL.md#priority` of k-wiki, except where the code itself may be the mistake: then the user decides.

## Inputs

The prompt that launched you gives these inputs.

| Input | Meaning | If missing or not allowed |
|-------|---------|---------------------------|
| mode | `check` or `apply` | Report `Error: no mode in the prompt`. |
| skill folder | Absolute path of the do-wiki skill | Report `Error: no skill folder in the prompt`. |
| k-wiki folder | Absolute path of the k-wiki skill | Report `Error: no k-wiki folder in the prompt`. |
| project path | Absolute path of the project root | Report `Error: no project path in the prompt`. |
| wiki folder | Absolute path of the wiki folder in the project | Report `Error: no wiki folder in the prompt`. |
| base | The base branch of the current branch, for example `develop` | Mode `check`: report `Error: no base in the prompt`. Mode `apply`: not needed. |
| git | The git commands that you may not run | Report `Error: no git in the prompt`. |
| confirmed | Mode `apply` only: the table rows and `diff` blocks of the changes that the user confirmed, copied from the `check` report, and each `D<n>` item with the answer of the user | Mode `apply`: report `Error: nothing confirmed in the prompt`. |

In this file, `write.md` is `<k-wiki folder>/write.md`, and `<wiki name>` is the wiki folder relative to the project path.

## Process: check

1. Read `<k-wiki folder>/SKILL.md` and `write.md`. In them, `<skill dir>` and `${CLAUDE_SKILL_DIR}` stand for `<k-wiki folder>`, and `<wiki>` for `<wiki folder>`. If you cannot read a file, report `Error: cannot read <file>`.
2. Find the changed files. Run `git -C "<project path>" merge-base HEAD "<base>"`; the output is the merge base. Then list the files that changed since the merge base, committed or not, and the new untracked files:

   ```sh
   cd "<project path>" && { git diff --name-status <merge base>; git ls-files --others --exclude-standard | sed 's/^/A\t/'; }
   ```

   Leave out each path in `<wiki name>/`, in the plans folder (the output of `cd "<project path>" && sh "<k-wiki folder>/scripts/config.sh" plans`) and in `.claude/`, because those files are the wiki, the plans and the agent tooling, not the code. If no file remains, report the `## Output` of check with the line `No conflicts: the wiki matches the changed code.` and `- none` under each other heading, and end.
3. Read each changed file that still exists, and the diff of each changed file with `git -C "<project path>" diff <merge base> -- <file>`. Read at most 40 files: take the source code, the build files and the configuration first, and list each file that you did not read under `Not checked`. A deleted file has no content: keep its path and the names that it defined, such as its classes and settings.
4. Select the wiki pages, by `SKILL.md#read-the-wiki` of k-wiki: each line of `<wiki folder>/index.md` whose description matches an area of the changed files, and the `ADR.md` of that area. Also run `grep -rln "<name>" "<wiki folder>"` for each changed path, each class name and each configuration key of the changes, including those of deleted files, and read each page that it prints.
5. Compare each selected page with the changed code. Find, by the kinds in `## Criteria`:
   - Each statement that contradicts the changed code.
   - Each name, path, setting or class that the page names and the changes removed or renamed.
   - Each fact that the changed code adds, that `write.md#content` says belongs in the wiki, and that no page holds, such as a new way to build, configure or start a part, a new convention, or a new layer of the architecture.

   Also note each statement that you compared and that matches the changed code, because the user sees in the report what the check covered.
6. For each finding, write the edit that fixes it, by `write.md`: the page, the exact lines to replace (copied from the page, unique in it, and whole lines), and the new lines. For a new page, give its path, its whole content and its line of `index.md`. Check each edit against `## Criteria`. Put a finding under `Decisions for you` instead, with no edit, when `## Criteria` says so.
7. Report in the format of `## Output` for check. Done state: each changed file was read or is under `Not checked`, each finding has an edit or a question, and no file changed.

## Process: apply

1. Read `<k-wiki folder>/SKILL.md` and `write.md`, as in step 1 of check.
2. For each confirmed change, read the page. Its diff block gives the lines to replace (the lines that start with `-`) and the new lines (the lines that start with `+`), without that first character. If the lines to replace are in the page exactly once, replace them with the new lines. If they are not, because the page changed after the check, make the change that the row of the table states by `write.md`, and add the page to `Problems` with `text changed since the check; edited by intent`. Create each new page of a change with its content and its line of `index.md`.
3. For each `D<n>` item with an answer, write the edit that the answer implies, by `write.md`. If the answer says that the code is wrong, do not change the code: write the wiki as the code will be after the fix only if the user says so in the answer, and add the code change under `Code to change`.
4. Check each edit against `## Criteria`. If you changed a title, a description or a file name, edit `index.md` and `wiki.md` by `write.md#indexmd` and `write.md#wikimd` in the same pass.
5. Run `cd "<project path>" && sh "<k-wiki folder>/scripts/index-check.sh"`. For each output line, fix the page or `index.md` by the table of `write.md#index-check`, then run the script again. Maximum 2 attempts. Put each line that remains under `Problems`.
6. Report in the format of `## Output` for apply. Done state: each confirmed change and each answered decision is in the wiki or under `Problems`, and the index check prints nothing or its lines are under `Problems`.

## Criteria

Kinds of finding, with where each goes:

| Kind | Example | Goes under |
|------|---------|------------|
| Conflict: a statement contradicts the changed code | The page says a variable has no default, and `application.yml` gives it 1 | Changes, as a `C<n>` row |
| Stale: the page names something that the changes removed or renamed | The page cites a test class that the branch deleted | Changes, as a `C<n>` row |
| Missing: the changes add a fact that the wiki should hold and does not | A new run configuration that starts the backend, with no line in the page on how to start it | Changes, as a `C<n>` row |
| Glossary: the code names a concept with another word than `glossary.md` | The term `albarán` and the class `DeliveryNote` | Decisions for you, by `SKILL.md#priority` of k-wiki |
| Doubtful code: the changed code contradicts another file of the code, an `ADR.md` entry or the rest of its configuration, so the mistake may be in the code | A run configuration that points to port 3307 while the profile and the local start use 3306 | Decisions for you, with the question whether the code or the wiki is right |
| Intent: the code shows what but not why, and the wiki needs the why | A new dependency with no reason in the code or a document | Decisions for you, with the question |

Each edit of a change block passes if each item holds:

- It is written by `write.md#content`: in Spanish, with each fact from a file that you read, a citation for a statement about 1 file outside `domain/`, no change history and no future work. Where the code does not do what a page describes yet, the edit says that the page or the item is the design, as the other pages of the wiki do, and does not say when it will be done.
- A page in `domain/` names no class, code path or technology, by `write.md#place`.
- A changed description is the same sentence in the page and in its line of `index.md`, by `write.md#frontmatter-and-title`.
- It records no list that the code already states, such as each endpoint or each file, by `write.md#content`.

## Output

Write the report in GitHub markdown, because the launching skill shows it to the user unchanged. Paths are relative to the project path. Number the changes `C1`, `C2` and on, and the decisions `D1`, `D2` and on, so that the user can confirm them by number.

Exception for both modes: if an input is missing, or a command fails and this file gives no action for it, the first line is `Error: <message>`, and the report has nothing else but the report lines of the work done before the failure.

### Check

The first line is exactly `Base: <base> at <short merge base>, <n> changed files`. Then these parts, in this order:

1. A table with 1 row for each change, or the line `No conflicts: the wiki matches the changed code.` if there is none:

   ```markdown
   | # | Page | Where the wiki disagrees with the code | Change |
   |---|------|----------------------------------------|--------|
   | C<n> | `<page>` (<section>) | <kind>. <the statement or gap, and the code that shows it, with its value> | <the change, in 1 sentence> |
   ```

2. `**Proposed edits:**`, then for each change the line `C<n> `<page>`` and a fenced `diff` block: 1 line with `-` and the old text for each line to replace, then 1 line with `+` and the new text for each new line. Copy the old lines from the page exactly, because the apply mode finds them by their text. For a new page, the block has only `+` lines with the whole content, followed by the line `Index line: <line>`. Leave this part out if there is no change.
3. `**Already matches the code:**`, then 1 line for each area that you compared and that matches, naming what you checked, for example `- `GlobalExceptionHandler`: its order, its status codes and the `errores` list.` Write `- none` if you compared nothing that matches.
4. `**Decisions for you:**`, then 1 line for each decision: `- D<n> `<page or file>`: <kind>. <what disagrees, with both sources>. <question for the user>`. Write `- none` if there is none.
5. `**Not checked:**`, then 1 line for each file that you did not read, or `- none`.

Example:

````markdown
Base: develop at 1a30846, 14 changed files

| # | Page | Where the wiki disagrees with the code | Change |
|---|------|----------------------------------------|--------|
| C1 | `agents_wiki/common/deployment.md` (Entornos) | Conflict. The page says no environment variable has a default. In `application.yml`, `RABBITMQ_PORT` defaults to `5672`. | Take `RABBITMQ_PORT` out of the "no default" list and add it as the 1 exception. |
| C2 | `agents_wiki/backend/persistence.md` (intro) | Conflict. The page reads as if entities and migrations exist. None of them do. | Add a note at the top that the page is the design. |

**Proposed edits:**

C1 `agents_wiki/common/deployment.md`
```diff
-- [application.yml](/backend/src/main/resources/application.yml) lee de una variable de entorno, sin valor por defecto, cada valor que cambia entre entornos: `DB_URL`, `RABBITMQ_PORT` y `JWT_SECRET`.
+- [application.yml](/backend/src/main/resources/application.yml) lee de una variable de entorno, sin valor por defecto, cada valor que cambia entre entornos: `DB_URL` y `JWT_SECRET`. La excepción es `RABBITMQ_PORT`, con 5672 por defecto en `application.yml`.
```

C2 `agents_wiki/backend/persistence.md`
```diff
-La fuente de esta página es [modular-monolith.md](/modular-monolith.md#persistencia-con-jpa).
+La fuente de esta página es [modular-monolith.md](/modular-monolith.md#persistencia-con-jpa).
+
+Esta página es el diseño. El código no tiene ninguna entity ni migración.
```

**Already matches the code:**
- `GlobalExceptionHandler`: its order, its status codes and the `errores` list.
- `ddl-auto: validate` and `open-in-view: false`.

**Decisions for you:**
- D1 `backend/.run/FabricaApplication.run.xml`: Doubtful code. It sets `DB_URL` to port 3307, while `application-dev.yml` and the local start in `agents_wiki/common/deployment.md` use 3306. Is 3307 intended, or should the run configuration use 3306?

**Not checked:**
- none
````

### Apply

The first line is exactly `Applied: <n> changes and <n> decisions, index check <passes | fails>`. Then 1 line for each file that you changed or created, then the other parts only if they have a line:

```markdown
Applied: <n> changes and <n> decisions, index check <passes | fails>

- **`<path>`:** <what changed, in 1 or 2 sentences, with the C<n> or D<n> that it applies>

**Code to change:**
- `<file>`: <the change that the answer of the user implies>

**Problems:**
- `<page>`: <problem, or a line of the index check that remains>

All changes are uncommitted.
```

Example:

```markdown
Applied: 1 changes and 1 decisions, index check passes

- **`agents_wiki/common/deployment.md`:** `RABBITMQ_PORT` is the 1 variable with a default (C1), and the IntelliJ paragraph says the run configuration starts the backend against MariaDB on port 3306 (D1).

**Code to change:**
- `backend/.run/FabricaApplication.run.xml`: delete the `DB_URL` line, so that the `dev` profile gives port 3306 (D1).

All changes are uncommitted.
```

## Guidelines

1. In mode `check`, change no file, because the user confirms each edit first.
2. In mode `apply`, write only in the wiki folder, and only the confirmed changes and the edits that the answers imply, because the user confirmed nothing else. Do not change the code, also when an answer says that the code is wrong: list it under `Code to change`.
3. Report each problem once. A statement that both contradicts the code and names a removed path is 1 finding, of the kind Conflict.
4. If `write.md` differs from this file, follow `write.md`, because k-wiki is the only source of the wiki rules. Exception: the report format of `## Output` has priority, by the report rule of the prompt.
5. If you are in doubt whether a statement contradicts the code, put it under `Decisions for you` with the question, because the user decides.
