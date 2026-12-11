---
name: k-wiki
description: Rules for reading and writing the agents wiki of a project, the agents_wiki/ folder or the folder that agents.config.json names. Covers where the wiki is, how to find the pages for a task through index.md, and how to write pages, index lines, topics, ADR decisions and glossary terms, with an index check script. Use when a task needs project knowledge, such as what the app does, its domain, users, architecture, conventions, decisions or how to build, test or deploy it, before you search the code. Also use before you create, write, edit, update, move, rename or delete a page, an index line, a topic, a decision or a glossary term in the wiki or agents_wiki. Do not use to create, scaffold, set up or init the wiki; use do-wiki create for that. Do not use to lint, audit or check the whole wiki; use do-wiki lint for that. Do not use to check the wiki for conflicts with the code of the current issue or branch and update it; use do-wiki update for that.
---

# k-wiki

The rules for the agents wiki of a project: where it is, how its folders and files are organized, how to read it and how to write it. Each agent that needs project knowledge, or changes wiki content, follows them.

## Index

| File | Content | When to load |
|------|---------|--------------|
| `write.md` | Rules for each change to the wiki: content, place, names, frontmatter, links, `index.md`, `wiki.md`, topics, decisions, glossary, and the index check | Before you create, change, move, rename or delete a file in the wiki |
| `templates/index.md` | Skeleton of `index.md` | When `write.md` tells you to create `index.md` |
| `templates/wiki.md` | Skeleton of `wiki.md` | When `write.md` tells you to create `wiki.md` |
| `scripts/config.sh` | Prints the wiki folder or the plans folder from `agents.config.json` | Step 1 of [Find the wiki](#find-the-wiki), and for future work by `write.md` |
| `scripts/frontmatter.sh` | Lists the pages, or each page with the value of a frontmatter key | Step 5 of [Read the wiki](#read-the-wiki). The index check also runs it. |
| `scripts/headings.sh` | Lists the headings of a markdown file | To find the anchor of a section. The index check also runs it. |
| `scripts/index-check.sh` | Checks names, frontmatter, topics and `index.md` against the pages | After each change to the wiki, by `write.md` |

In the other files of this skill, `<skill dir>` stands for `${CLAUDE_SKILL_DIR}`, and `<wiki>` for the wiki folder of [Find the wiki](#find-the-wiki). Run each script from the project root.

## Key concepts

- Wiki: a folder of markdown pages that records what the project does, how it is built and why. Its source is the code.
- Part: an application or service of the project, with its own folder at the wiki root, for example `front/` and `back/`, or `app/` in a project with 1 application.
- `domain/`: the intent of the project, with no code: 1 page for each domain concept, 1 page for each process that spans concepts, `users.md` for the roles, and the domain `glossary.md`.
- `common/`: the technical content that all parts share. It exists only in a project with 2 or more parts.
- Page: a `.md` file of the wiki other than `index.md`. It starts with frontmatter that has only `description`, then a `# ` title.
- Description: what the page contains, ending with `Leer cuando <tarea>.` It is also the text of the line of the page in `index.md`.
- `index.md`: the entry at the wiki root: a project summary, the line of `wiki.md`, then 1 line for each page, grouped by top-level folder.
- `wiki.md`: the page at the wiki root that explains the wiki to a person or an agent without this skill.
- Topic: a folder for a subject that needs 2 or more pages, or a file of `templates/`, `examples/`, `references/`, `scripts/` or `assets/`. Its entry is `TOPIC.md`, which lists each file of the topic. `index.md` lists only the `TOPIC.md` of a topic.
- `ADR.md`: the decisions of its folder, numbered `ADR-01`, `ADR-02` and on.
- `glossary.md`: the words with a project-specific meaning in its folder, 1 term for each line.
- Fill-in comment: a `<!-- fill in: ... -->` comment. A section that holds only this comment has no content yet. Do not take a fact from the comment. Take the fact from the code instead, by step 6 of [Read the wiki](#read-the-wiki).
- Plans folder: where future work is written, outside the wiki. The key `plans` of `agents.config.json`, or `agents_plans/`.
- Sources: the `description` comes from the idea of the [Open Knowledge Format](https://okf.md/spec/), and the one line for each page in `index.md` from [Karpathy's LLM wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f). The wiki does not follow either specification: when the 2 differ from this skill, follow this skill.

## Project conventions

### Find the wiki

1. Run `sh ${CLAUDE_SKILL_DIR}/scripts/config.sh wiki` from the project root. It prints the key `wiki` of `agents.config.json`, or `agents_wiki` if the file or the key is missing. The output is `<wiki>`.
2. Run `test -d "<wiki>"`. If the folder does not exist, the project has no wiki: do not read or write wiki content, and tell the user `The project has no agents wiki. Run /do-wiki create to create it.` Then continue the task from the code. Do not create the folder or a page, because `/do-wiki create` sets up the folders, the pages and the configuration together.

Done state: `<wiki>` is a folder that exists, or you told the user that the project has no agents wiki and continue from the code.

### Read the wiki

Read the wiki before you search the code, so that the task follows the decisions and conventions of the project.

1. In `<wiki>/index.md`, select each line whose description matches the task, and read its page.
2. If a selected line links to a `TOPIC.md`, read it. Then read each file of the topic whose sentence in the list of `TOPIC.md` matches the task.
3. Before you propose a change in an area, read the whole `ADR.md` of that area: the one of its topic, and the one of its top-level folder. If the area spans parts, also read `<wiki>/common/ADR.md`. If one of these files does not exist, that folder has no decisions: skip it and continue.
4. When you name a concept in code or text, look the term up in the `glossary.md` of `domain/`, of `common/`, of the part that you change and of the topic that you change. If the file does not exist or does not hold the term, the term has no project-specific meaning: continue.
5. If `index.md` does not exist, list each page with its description by `sh ${CLAUDE_SKILL_DIR}/scripts/frontmatter.sh description`, and select from that list instead. Tell the user that `index.md` is missing. You may also run this command, with `grep -i <word>`, if the index has no matching line, because it also lists the files of topics.
6. If the wiki does not cover what the task needs, for example a section has only a fill-in comment, search the code.

Done state: you read each page that matches the task, and each `ADR.md` of the area that you change.

### Priority

- The code has priority over the wiki. If a page contradicts the code, follow the code, and fix the page by `write.md`. If you may not write to the wiki in this task, report the conflict to the user.
- Exception, the glossary: if the code and a `glossary.md` disagree on a term or its meaning, tell the user, and change neither the code nor the glossary, because only the user knows which name is meant.
- If a user instruction conflicts with a rule of this skill, follow the user instruction.

### Write the wiki

Before you create, change, move, rename or delete a file in the wiki, read `write.md` and follow it. It ends with the index check to run after the change.

## Recommended patterns

The start of a `TOPIC.md`, with its frontmatter and the list of its files:

```markdown
---
description: Los ficheros de un componente del front, su esqueleto y un ejemplo completo. Leer cuando creas o cambias un componente.
---

# Componentes

- [TOPIC.md](TOPIC.md): this page, the core idea of the topic and how to work with it.
- [structure.md](structure.md): the files of a component, its inputs, outputs and signals.
- [templates/component.ts](templates/component.ts): the skeleton of a new component.
- [examples/invoice-table/](examples/invoice-table/): a complete list component.
```

For a new `index.md` or `wiki.md`, start from `templates/index.md` or `templates/wiki.md`, by `write.md`.

## Examples

Task: add a discount to the invoice total, in a wiki with these lines of `index.md`:

```markdown
## Dominio

- [Factura](domain/invoice.md) — Los estados de la factura, el rol que puede pasar una factura a cada estado y la numeración por serie y año. Leer cuando creas, emites, anulas o corriges una factura.
- [Usuarios](domain/users.md) — Los 3 roles y las pantallas que puede abrir cada rol. Leer cuando añades una pantalla o cambias quién puede usarla.

## Back

- [Persistencia](back/persistence/TOPIC.md) — Los repositories, las migraciones y sus plantillas. Leer cuando añades una tabla, una columna o un repository.
- [Decisiones del back](back/ADR.md) — Las decisiones del back con sus alternativas descartadas. Leer cuando propones un cambio en el back.
```

Incorrect, because the task changes the invoice and the amounts, and the agent searched the code first:

```text
grep -rn "total" back/src
```

Correct: read `domain/invoice.md`, then `back/ADR.md` because the change is in the back, then `back/persistence/TOPIC.md` and its files on migrations if the discount needs a column. Search the code after that, for what the pages do not cover.

Task: add a screen that only 1 role may open. Correct: read `domain/users.md`, then `back/ADR.md` if the back checks the role. Do not read `domain/invoice.md` or `back/persistence/TOPIC.md`, because their descriptions do not match the task.

## Anti-patterns

- Reading each page of the wiki for every task. It fills the context with pages that do not apply. Select pages by their description in `index.md` instead.
