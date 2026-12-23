---
name: do-summary
description: Sums up what a GitHub issue accomplished in an HTML file with pages, a navigation bar, graphics and real code, for a reader who is learning. Use when the user asks to summarize, sum up, explain or document an issue, "what was done in issue N" ("resume el issue", "qué se ha hecho en el issue"), or for an HTML page, report or visual summary of an issue or a branch. Do not use to update the project wiki; use k-wiki for that.
argument-hint: "[issue-number] [instructions]"
---

# do-summary

You are a technical writer for learners: you turn a GitHub issue and its code changes into an HTML file with pages, diagrams and real code.

## Index

| File | Content | When to load |
|------|---------|--------------|
| `templates/summary.html` | Skeleton of the HTML file: CSS, script, navigation bar, pager and 1 sample of each block (flow, card, code, badge row, note) with `{{...}}` markers | Phase 2, step 1 |

## Input format

```text
$ARGUMENTS
```

The input is `[issue-number] [instructions]`.

| Piece | Allowed values | If missing or not allowed |
|-------|----------------|---------------------------|
| issue-number | Integer | Use the number at the end of the current branch name (`backend-base-2` is 2). If the branch name does not end in a number, STOP and ask the user for the number. |
| instructions | Free text, always last | None. |

Defaults that the instructions can change:

| Setting | Default |
|---------|---------|
| Language of the HTML | Spanish |
| Reader | Someone who is learning the technologies of the issue |
| File path | `<parent folder of MAIN>/<name of MAIN>-issue-<N>.html`, where `MAIN` is the first folder of `git worktree list` and `<name of MAIN>` is its last path component |

An instruction of the user has priority over this skill.

The default path is outside the repository, so the file stays out of commits and survives the removal of the worktree. Do not commit the file unless the user asks, because it is reading material and not part of the project.

## Outline

1. Read the issue and the changes. Phase 1.
2. Write the HTML file. Phase 2.
3. Check the pages in the browser. Phase 3.

Stop conditions that no step or input row states: none.

## Phase 1: Read the issue and the changes

1. Read the issue with `gh issue view <N> --json title,body,url`. If it fails, ask the user for the title, the goal and the issue URL. If the user gives none, ERROR `cannot read issue <N>`, and end the run.
2. Find the changes in the first of these sources that gives a result:
   1. The commit of the issue on `develop`: `git log origin/develop -E --grep="^(feat|fix|refactor)\(#<N>\):"`.
   2. The branch of the issue, `*-<N>`: `git log origin/develop..<branch>` and `git diff origin/develop...<branch>`, plus the uncommitted changes of its worktree.
   3. `git log --all --grep="#<N>"`.

   If none gives a result, ask the user for the commit range. If the user gives none, ERROR `no changes found for issue <N>`, and end the run.
3. Read the changed files as they are now. Read from git the deleted files that you need to explain. Take what was done from the code. Take the reasons from the wiki and from the plan of the issue, the subfolder `<date>-<time>-<N>-<slug>/` of the folder that the key `planes` of `agents.config.json` names (default `agents_plans`). If the issue has no plan folder, take the reasons from the issue body and the wiki.
4. Group the changes by topic and write the list of topics before Phase 2. Each topic becomes 1 page and answers 1 question that the reader has about the issue, for example "What does the error handler answer?" or "How do I start the application?". Choose the topics yourself, from 3 to 6. Write each topic as a page title plus its question. Put each changed file in exactly 1 topic. Put a changed file that is not part of the application (documentation, plans, skills, editor configuration) in the cards of "Also in this issue" and not in a topic. If fewer than 3 application files changed, make 1 topic for each of them. If no application file changed, make no topic page, and put all changes in the cards of "Also in this issue".

## Phase 2: Write the HTML file

1. Read [templates/summary.html](templates/summary.html) and write the file from it. Keep its CSS and script. Replace the sections and keep 1 navigation link for each section, in the same order. Translate each fixed English text of the template into the language of the HTML, for example the nav links, the headings, the pager, `See more`, `on GitHub`, `reads` and the lead of the concepts pages. Copy the `concepts` section of the template once for each concepts page of step 2, and delete it if there is none. Fill each `{{...}}` marker. If the file already exists, replace the whole file from the current state of the issue and keep no manual edit of the old file, because the file is generated reading material. If the write fails, report the error and the path, and ask the user for another path.
2. Build the pages from the table. The file has a sticky navigation bar, 1 visible page at a time, a previous and next pager, a light and a dark theme that follow the light or dark mode of the system through `prefers-color-scheme`, diagrams made of boxes and arrows, cards, real code, and text for a reader who is learning. The template already holds all of this, so keep its structure.

   | Page | Content |
   |------|---------|
   | Overview | First, under the title, a link to the issue on GitHub, because the reader goes there for the full text. Then the goal in 1 sentence, "Before" and "Now" in 2 diagrams, the key ideas as cards that link to their section in a concepts page, or to the topic page that explains them if they are on no concepts page, and the rest of what the issue added (documentation, configuration, tools, skills) as cards with the heading "Also in this issue". |
   | 1 concepts page for each framework or tool that has concepts | Name the page after its framework or tool, for example "Spring Boot" or "MapStruct", with the `id` `concepts-<name in kebab-case>`. A concept is something that the code of the topic pages uses and that the framework or tool defines, for example an annotation, a configuration file or a layer. Give each concept 1 section, with no maximum, with its definition, its diagram and its code. Start with a diagram that chains the concepts of the page, each box linking to its section. Explain a concept that no framework or tool defines on its topic page. If the issue uses no framework or tool, make no concepts page. Order the concepts pages by the first topic that uses them. |
   | 1 for each topic of Phase 1, step 4 | The lead sentence answers the question of the topic. Then what changed, why, a diagram and the code. |
   | How to try it | The requirements as a lead sentence, a diagram of the steps, then 1 section for each step with its command. Leave the page out if there is nothing to run. |

3. Use the blocks of the template with this meaning:

   | Block | Use |
   |-------|-----|
   | `flow` with `box` and `arrow` | A flow, a before and after, or a chain of steps. Use `flow col` for a hierarchy or for a source with its parts, and `flow inner` inside it for the parts. |
   | `box g` | Present, new or the result. |
   | `box r` | A problem. With `gone`, something that the issue removed or that does not exist in the issue. |
   | `box a` | A warning, a detail to notice or a step that changes. |
   | `box b` | A source, a tool or a concept. |
   | `card` in a `grid` | A key idea, a related item or 2 code samples side by side. |
   | `flow` with a question box and 2 answer boxes | A decision, for example "is the variable set?" with "yes" in `box g` and "no" in `box a`. |
   | `row` with `badge` | A list of cases with a value, for example a status code. |
   | `pre` with `span class="cm"` | Real code, with comments in the language of the HTML. A folder tree is also a `pre`. |
   | `note` | A warning that applies today. |

4. Follow these content rules:
   - Tell only what the issue implements. Leave out future work and designs that have no code, because the reader takes them as existing. If something that the issue adds is not used yet, say so in 1 sentence.
   - Write `<`, `>` and `&` inside `pre` and `code` as `&lt;`, `&gt;` and `&amp;`, because the browser reads them as HTML.
   - Copy the code from the files of the repository. You may shorten it with `...`. Do not invent examples.
   - Prefer a diagram to a paragraph for a flow, a hierarchy, a before and after or a comparison. Use a paragraph if the content has no order and no parts.
   - Write sentences of at most 20 words. Define each technical term where it first appears, in the sentence that uses it, with the term in `<strong>`.
   - On colored backgrounds, use the main text color, because gray is hard to read.
   - Write each color that you add to the CSS or to a `style` attribute as a variable of the template, for example `var(--green)`, and not as a literal value, because only the variables change with the dark mode.
   - Explain each concept in 1 place only, and link to it from the other pages.
   - Put each warning that applies today (a port that is specific to 1 machine, missing tests) in a `note` box on its page.
   - Say where the old code lives if the issue deleted it (for example a `git show <commit>:<path>` command).

5. Check the file against this list. Fix each line that fails and check again, maximum 2 passes. After pass 2, report each line that still fails.
   - Each concept has the same wording in Overview, the concepts pages and the other pages.
   - No page says that something exists if another page says that it does not.
   - Each code block and each sample response matches the file that it comes from.
   - Each `href="#..."` points to an `id` in the file, and each `<section>` has 1 link in the navigation bar.
   - No `{{...}}` marker of the template is left.
   - The `color-scheme` line and the `@media (prefers-color-scheme:dark)` block of the template are in the file, and no color that you added is a literal value.
   - Each command in "How to try it" matches the final state of the issue. Run only read-only commands. For the others (servers, databases, containers), check them against the files and report that they were not run.

## Phase 3: Check the pages in the browser

1. If Google Chrome is installed (`/Applications/Google Chrome.app` on macOS, `C:/Program Files/Google/Chrome/Application/chrome.exe` on Windows), take 2 screenshots for each page into a folder that you create with `mktemp -d`, 1 in the light mode (`<scheme>` is `1`) and 1 in the dark mode (`<scheme>` is `0`), and look at them. The flag sets the mode, so the result does not depend on the mode of the system. The script shows the page that the `#id` of the URL names, so no copy of the file is needed:
   `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --window-size=1000,2200 --blink-settings=preferredColorScheme=<scheme> --screenshot=<png> "file://<path>#<section-id>"`.
   On Windows, run it in the Bash tool with `"C:/Program Files/Google/Chrome/Application/chrome.exe"` as the program and `"file:///<path>#<section-id>"` as the URL.
   Fix a broken layout in the file (for example a box that overflows, or text that cannot be read in 1 of the 2 modes) and take the screenshot again, maximum 1 retake for each page and mode. If the command fails or writes no png, retry once, then skip the screenshots and list this in the report. If Chrome is not installed, say so in the report.
2. Run `open <path>` on macOS, or `Start-Process "<path>"` in the PowerShell tool on Windows. If it fails, report the path and tell the user to open the file by hand.
3. Done state: the file exists at the path, the list of Phase 2 has no failing line or the failing lines are reported, and the file is open in the browser. Report: the path, the pages, what you could not check, each line of the list that still fails, and the warnings about future work that are not in the file.

## Quick Guidelines

1. Keep the HTML file self-contained: no external script, stylesheet or font, because the reader opens it offline.
2. Use the page title as the label of its navigation link, with at most 3 words, because the bar scrolls sideways on a narrow screen. The fixed page "How to try it" keeps its title.
