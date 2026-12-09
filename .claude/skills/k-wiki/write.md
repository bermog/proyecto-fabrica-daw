# Writing the wiki

The rules for each change to the wiki: what to write, where, in which format, and the check after the change. `<wiki>` is the wiki folder and `<skill dir>` is the folder of the k-wiki skill, both as `SKILL.md` gives them.

## Index

| Section | Content |
|---------|---------|
| [Content](#content) | What to write, what to leave out, citations, fill-in comments |
| [Place](#place) | The folder of each kind of content |
| [File names](#file-names) | Reserved names and page names |
| [Frontmatter and title](#frontmatter-and-title) | The `description` key and the `# ` title |
| [Links](#links) | Paths, anchors, moves and renames |
| [index.md](#indexmd) | The entry page and its lines |
| [wiki.md](#wikimd) | The page that explains the wiki |
| [Topics](#topics) | Folders for subjects that need 2 or more pages, or a file of a subfolder such as `templates/` |
| [Decisions](#decisions) | `ADR.md` entries and the admission test |
| [Glossary](#glossary) | `glossary.md` terms |
| [Index check](#index-check) | The script to run after each change, and the fix for each line |

## Content

The wiki records how the project is now, and why. Write each page, each description, each index line and each glossary definition in Spanish. Keep the technical terms in English, for example endpoint, use case, mapper, frontmatter, build or deploy, and keep the names of the code as the code writes them. Write:

- What the product does, for whom, and with which domain concepts.
- How it is built: the architecture, the communication between parts, the data model and the conventions.
- Why it is built so: the decisions and the discarded alternatives.
- How to build, configure, start, deploy and work on it.

Do not write:

- What the code already states, for example a list of endpoints, components or files. Write where in the code to look instead, because a copied list goes out of date.
- Change history, for example `before X, now Y`, `previously`, `formerly`, `was changed to`, `no longer` or `until recently`. Git holds it. When something changes, rewrite the statement, and remove names and paths that do not exist any more, because an agent takes each statement as true now.
- Future work, for example `Credit notes are next`. Write it in a plan in the plans folder, the output of `sh <skill dir>/scripts/config.sh plans` run from the project root. Do not link to a plan, name a plan file or name the plans folder in the wiki, also not in a code span, because a plan describes a state that does not exist yet. Exception: `wiki.md` may name the plans folder, because it states the rule. A plan file is a file in the plans folder. When a plan is done, rewrite the parts that still hold into the pages.
- General instructions for agents. Write them in the root `AGENTS.md`.

Rules for each statement:

- Write only what the code shows or the user confirmed.
- If 2 pages contradict each other, check the code. If the code shows which statement is true, fix the other page. If it does not, ask the user which is true, because only the user knows an intent that the code does not show.
- Cite a file of the repository with a link whose path starts with `/` at the repository root: `[InvoiceService](/back/src/main/java/shop/billing/InvoiceService.java)`.
- For a statement about 1 line, you may cite the line in a code span instead, with the path from the repository root and the line number: `back/src/billing/invoice.ts:42`. A code span is a citation of a repository path only if each of these is true, outside a fenced code block. A path in plain text is not a citation.
  - Its text has no space and none of the characters `<`, `>`, `*`, `$`, `{`, `}`, because such text is a command or a placeholder.
  - Its text contains a `/` or ends in `:<line>`, where `<line>` is a number. A bare file name, such as `CLAUDE.md`, is a name and not a citation.
  - Its text, without `:<line>`, does not resolve to a file or folder inside the wiki, neither from the folder of the page nor from the wiki root.
- If a statement rests on a document outside the repository, link the document by its URL in the sentence.
- When you write the content of a section that holds a `<!-- fill in: ... -->` comment, remove the comment.

## Place

| Content | Place |
|---------|-------|
| What the app does and for whom: 1 domain concept | `domain/<concept>.md`, for example `domain/invoice.md` |
| A process that spans 2 or more domain concepts | `domain/<process>.md`, for example `domain/sales.md` |
| The user roles and what each role can do | `domain/users.md` |
| A domain term | `domain/glossary.md`, by [Glossary](#glossary) |
| How 1 part is built, or how work is done in it | A page in the folder of the part |
| Technical content that all parts share | A page in `common/` |
| A technical term with a project-specific meaning | The `glossary.md` of the part that uses it, or of `common/` if all parts use it |
| A subject that needs 2 or more pages, or a file for `templates/`, `examples/`, `references/`, `scripts/` or `assets/` | A topic in the folder where its page would go, by [Topics](#topics) |
| A decision | The `ADR.md` of its topic, or of the top-level folder of its subject if no topic covers it, by [Decisions](#decisions) |
| Future work, general instructions for agents | Outside the wiki, by [Content](#content) |

- `domain/` holds intent only. Write no class name, code path or technology in it, because a reader of `domain/` asks what the app does, not how. Write the technical side on a page of the part, and link to it.
- Each application or service of the project is a part, with a folder at the wiki root, named as the project calls the part, for example `front/` and `back/`, or `app/` for a single application.
- `common/` exists only if the project has 2 or more parts. A project with 1 application keeps its technical pages in its part folder. When the project gets a second part, create `common/`, move each page that applies to both parts into it, and edit `index.md`, `wiki.md` and the links in the same change.
- The wiki root holds only `index.md`, `wiki.md` and the top-level folders: `domain/`, `common/` and 1 folder for each part.
- A folder inside a top-level folder is a topic folder, or a subfolder of a topic. Put a page directly in its top-level folder instead of in a plain subfolder, because `index.md` groups pages by top-level folder only.

## File names

- Reserved names: `index.md`, `wiki.md`, `glossary.md`, `ADR.md`, `TOPIC.md`. Use each only for its own content: the entry, the explanation of the wiki, the glossary, the decisions and the entry of a topic.
- `index.md` and `wiki.md` exist only at the wiki root. Each folder has at most 1 `glossary.md` and 1 `ADR.md`.
- Each other page: lowercase words joined with hyphens, for example `invoice-numbering.md`.

## Frontmatter and title

Each page except `index.md` starts with frontmatter that has only the key `description`, then the title:

```markdown
---
description: Los estados de la factura, el rol que puede pasar una factura a cada estado y la numeración por serie y año. Leer cuando creas, emites, anulas o corriges una factura.
---

# Invoice
```

- Do not add another key, such as `type`, `tags`, `title` or `sources`. Write what such a key would say in the body or in the description instead, because the folder and the file name say what a page holds, and the [index check](#index-check) reports each other key.
- Write `description` on its line as `description: <value>`, with 1 space and without quotes, because the [index check](#index-check) and `frontmatter.sh` read only that line. Do not use a block value (`>`, `>-`, `|`).
- The description says what the page contains, not only what it is about, then ends with `Leer cuando <tarea>.`. The agent selects the page by this sentence.
- Write no `: ` and no ` #` in the description, and do not start it with `[`, `{`, `'`, `"`, `*`, `&`, `!`, `%`, `@` or a backtick, so that it stays plain YAML. Reword the sentence instead, for example with a comma.
- The description is the same sentence as the line of the page in `index.md`. When you change the description in the line of `index.md`, change the `description` of the page in the same edit.
- The title is the first `# ` heading after the frontmatter and outside code blocks. `index.md` uses it as the link text. A title has no `[` or `]`, because the index line would not be a markdown link.

Incorrect, because it names the subject only, has no `Leer cuando` and is not plain YAML:

```yaml
description: Seguridad: el back end
```

Correct:

```yaml
description: Cómo comprueba el back el JWT de cada petición, los 3 roles y los endpoints abiertos sin login. Leer cuando añades un endpoint o cambias quién puede llamarlo.
```

Incorrect, because it says what the page is about and not what it contains:

```yaml
description: Información sobre el despliegue. Leer cuando despliegas.
```

Correct:

```yaml
description: Las imágenes Docker, las variables de entorno de cada parte y los comandos para desplegar en staging y producción. Leer cuando despliegas, añades una variable o cambias una imagen.
```

## Links

- Only `[text](target)` is a link. A `[[wikilink]]` is not a link: write `[text](target)` instead.
- A path with a leading `/` resolves from the repository root: `/back/src/main/App.java`. A path without a leading `/` resolves from the folder of the file that holds the link: from `back/architecture.md`, the common decisions are `../common/ADR.md`. A path with a scheme, such as `https:`, is a URL.
- Use the shortest clear form: a relative path for a file of the wiki, a path with a leading `/` for a file outside the wiki.
- Paths are case-sensitive. Encode a space in a path as `%20`.
- A link to a section adds the heading anchor: `[series](numbering.md#series)`. The anchor is the heading text in lowercase, without punctuation except hyphens, underscores and spaces, with each space replaced by a hyphen, as on GitHub: `## Series and numbers (v2)` gives `#series-and-numbers-v2`. A repeated heading gets `-1`, `-2` in order. To list the headings of a page, run `sh <skill dir>/scripts/headings.sh <file>`.
- When you move or rename a file or reword a heading, find the links to the old path or anchor, for example with `grep -rn 'numbering.md#series' <wiki>/`, and edit them in the same change.

## index.md

`index.md` is the entry of the wiki, at the wiki root. It has no frontmatter. Its parts, in this order:

1. `# <Wiki title>`.
2. The project summary: what the project is, for whom, its main folders and technologies, and what the wiki documents. It is required.
3. The line of `wiki.md`.
4. Each page, grouped under 1 `## ` heading for each top-level folder: `## Dominio` for `domain/`, `## Común` for `common/`, and for a part the folder name with a capital first letter and spaces for the hyphens, for example `## Backend` and `## Admin portal` for `admin-portal/`. The index check maps `Dominio` and `Común` to their folders.

Each page has 1 line, with a dash bullet and an em dash:

```markdown
- [<title of the page>](<path from the wiki root>) — <description>
```

- The path has no leading `/`: it starts at the wiki root, the folder of `index.md`, for example `domain/glossary.md`.
- From a topic, list only its `TOPIC.md`, under the heading of the top-level folder of the topic. The other files of a topic have no line.
- Do not create an `index.md` in a subfolder, because agents read only the root `index.md`. Add the line to the root `index.md` instead.
- Edit `index.md` in the same change when you create, move, rename or delete a page, or change its title or its description.
- If `index.md` does not exist, create it from `<skill dir>/templates/index.md`, with 1 line for each page. Write the summary from the code. Ask the user for each part of the summary that the code does not show, for example who the users are.

## wiki.md

`wiki.md`, at the wiki root, explains the wiki to a person or an agent that does not have this skill. It is a page with a `description` and a title, and its line in `index.md` comes right after the summary. Its sections are `## Carpetas`, `## Ficheros` and `## Formato`.

- When you add or remove a top-level folder or a topic, edit the `## Carpetas` section of `wiki.md` in the same change.
- If `wiki.md` does not exist, create it from `<skill dir>/templates/wiki.md`. Fill in the folders and topics of the wiki and the plans folder.

## Topics

A topic is a folder for a subject that needs 2 or more pages, or a file of `templates/`, `examples/`, `references/`, `scripts/` or `assets/`.

- Put the topic folder where the page of the subject would go: in `domain/`, in the folder of a part, or in `common/`. Not at the wiki root, and not as a top-level folder.
- The entry is `TOPIC.md`. Right after the title, it lists each file of the topic, also the files in its subfolders, with 1 sentence each, because an agent finds a file of the topic only through that list. Then it gives the core idea of the topic.
- The topic is closed: from outside the topic, link only to `TOPIC.md`. Inside the topic, the files link to each other.
- The files of the topic are the files in its folder and in the subfolders of that folder. They have no line in `index.md`, because their folder has a `TOPIC.md`. Each `.md` file of the topic has its own frontmatter and title.
- Do not put a `TOPIC.md` in a subfolder of a topic, because `index.md` does not list it and no agent finds it. Split a topic that covers 2 or more independent subjects into 1 topic for each subject instead.
- The decisions of the topic go in its own `ADR.md`.
- Optional subfolders: `templates/` (skeletons with gaps), `examples/` (what an output looks like), `references/` (reference documentation), `scripts/` and `assets/` (schemas, images).
- If a task of the topic can run as a script, write the script in `scripts/` of the topic. If a script exists for a task, run it instead of doing the task by hand, because the script gives the same result in each run.

To turn a page into a topic when its subject needs a second page or a file of a subfolder:

1. Create the folder, named as the page without `.md`, in the folder of the page.
2. Split the content of the page between `TOPIC.md` and the new pages, then delete the page.
3. In `index.md`, replace the line of the page with the line of `TOPIC.md`.
4. Point each link to the page at `TOPIC.md` or at the anchor in it, and add the topic to `wiki.md`.
5. Run the index check by [Index check](#index-check). Done state: the old page does not exist, `index.md` has the line of `TOPIC.md` and no line of a file of the topic, `wiki.md` names the topic, and the check prints nothing or the user has its lines.

## Decisions

An `ADR.md` explains why something is as it is, and what was discarded, so that nobody tries the discarded option again. Create the `ADR.md` of a folder with its first entry.

Write an entry only if each of these is true:

- There was a real choice.
- There was at least 1 other option that the project could have used, and you can state why it was discarded.
- The reason does not show in the code.

Not a decision: a value visible in the code, a restatement of what the code does, the usual way to do something in that technology, or a change from an earlier state. Write a non-obvious reason for a value in a code comment next to the value, or on the technical page that applies it.

Incorrect, because the value shows in the code and nothing was discarded:

```markdown
## ADR-05 · El código de cliente tiene como máximo 32 caracteres
```

Correct, as a code comment next to the value:

```java
// 32: la longitud del código de cliente en el fichero de Hacienda.
@Size(max = 32)
```

- Number the entries of each file in sequence from `ADR-01`. Append a new entry at the end. Do not reuse a number, because other text cites the number: `ADR-03 of back/ADR.md`.
- The heading states the decision, not the subject: `## ADR-04 · Los importes son BigDecimal`, not `## ADR-04 · Importes`.
- Each entry has 4 fields: `**Contexto**`, `**Decisión**`, `**Alternativas descartadas**`, `**Consecuencias**`.
- Each entry is in force. If a decision changes, rewrite its entry. If a decision does not apply any more, delete its entry, and leave its number unused. Do not keep 2 entries that contradict each other.
- Also write the rule that a decision creates on the page that the rule governs, because an agent that reads that page does not read the decision file.
- The current architecture, with its classes, packages, annotations, routes and settings, is on the `architecture.md` page of its folder and on the other technical pages, not in `ADR.md`. The `**Decisión**` field states the choice in 1 to 3 sentences and links the page that holds the rules that apply it. Source: [Decisiones (ADR)](https://logongas.es/doku.php?id=cursos:sdd:agents_wiki#decisiones_adr).

Example entry:

```markdown
## ADR-01 · Los importes son BigDecimal

**Contexto**: Los totales de las facturas deben cuadrar al céntimo con el informe de Hacienda.
**Decisión**: Los importes son `BigDecimal` con escala 2 y redondeo `HALF_UP`.
**Alternativas descartadas**: `double`, porque da errores de redondeo. Céntimos enteros, porque la librería de impuestos trabaja con decimales.
**Consecuencias**: Cada columna de importe es `NUMERIC(12,2)`. Los tests comparan importes con `compareTo`.
```

## Glossary

A `glossary.md` holds the words with a meaning that is specific to the project, for the content of its folder: the domain terms in `domain/glossary.md`, and the technical terms of a part, for example what the front calls a dialog, in the `glossary.md` of that part.

- 1 term for each line, as `- **<term>**: <definition in 1 or 2 sentences>.` Reason: 1 line for each term lets an agent find a term with `grep`.
- The list lines, the lines that start with `- `, are in alphabetical order of the term, ignoring case, as `LC_ALL=C sort -f` sorts them. Other lines, such as the heading, do not count for the order.
- Leave out general technical terms, for example endpoint or DTO.
- Code and text use the term of the glossary with its meaning, not a synonym. If the glossary says `credit note`, the class is `CreditNote`, not `InvoiceCorrection`. If you need a new word, add it to the glossary in the same change.

## Index check

Run `sh <skill dir>/scripts/index-check.sh` from the project root after each change to a file of the wiki. No output means that each page has its name and frontmatter, that `index.md` matches the pages, and that each line of `index.md` points to a file that exists, under the heading of its folder.

Each line of the output is `<file>: <problem>`. The problems, and the fix for each:

| Problem | Fix |
|---------|-----|
| `no wiki folder` | Stop the change, and tell the user to run `/do-wiki create`. |
| `no file` (the file is `index.md` or `wiki.md`) | Create the file by [index.md](#indexmd) or [wiki.md](#wikimd). |
| `file at the wiki root` | Move the file into its top-level folder by [Place](#place). |
| `index.md in a subfolder`, `wiki.md in a subfolder` | Move the lines of an `index.md` to the root `index.md`, and the content of a `wiki.md` to the root `wiki.md`, then delete the file. |
| `folder outside a topic` | Move its files into the top-level folder, or make the folder a topic by [Topics](#topics). |
| `name not lowercase words with hyphens` | Rename the file by [File names](#file-names). |
| `frontmatter not closed`, `no frontmatter`, `no description` | Add the frontmatter or the key by [Frontmatter and title](#frontmatter-and-title). |
| `key other than description: <key>` | Remove the key. Move a fact that it holds into the body or the description. |
| `description not on 1 line`, `description not plain YAML`, `description does not end with Leer cuando <tarea>.` | Rewrite the description by [Frontmatter and title](#frontmatter-and-title), and its line in `index.md`. |
| `TOPIC.md in a subfolder of a topic` | Split the topic by [Topics](#topics). |
| `TOPIC.md in a top-level folder` | A top-level folder is not a topic. Move the `TOPIC.md` and the files that it lists into a topic folder inside the top-level folder by [Topics](#topics), then update the index line of the topic and the links to the moved files. |
| `topic file in index` | Remove the line of the file from `index.md`. |
| `no title` (the file is a page) | Add a `# ` title, then run the script again for the index line. |
| `title with [ or ]` | Remove the brackets from the title, then run the script again for the index line. |
| `index out of date` | Add or correct the line of the page in `index.md`: its title, path and description. |
| `frontmatter in index.md`, `no title`, `first heading is not a # title`, `no project summary` (the file is `index.md`) | Rewrite the start of `index.md` by [index.md](#indexmd). |
| `index line not in the form - [Title](path) — description: <line>` | Rewrite the line by [index.md](#indexmd). |
| `index path with leading /: <path>` | Remove the leading `/` from the path. |
| `index line without file: <path>` | Remove the line, or correct its path. |
| `index line under the wrong heading: <path>` | Move the line under the heading of its top-level folder by [index.md](#indexmd). The line of `wiki.md` goes before the first `## ` heading. |

For each line of output, fix the file or its line in `index.md`, then run the script again. Maximum 2 attempts. If a line remains, report it to the user. If the script fails with an error, report the error to the user and do not fix the files by hand. Done state of a change: the script prints nothing, or the user has its lines.
