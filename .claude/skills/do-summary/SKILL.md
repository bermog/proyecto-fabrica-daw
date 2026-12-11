---
name: do-summary
description: Sums up what a GitHub issue accomplished in an HTML file with pages, a navigation bar, graphics and real code, for a reader who is learning. Use when the user asks to summarize, sum up, explain or document an issue, "what was done in issue N" ("resume el issue", "qué se ha hecho en el issue"), or for an HTML page, report or visual summary of an issue or a branch. Do not use to update the project wiki; use k-wiki for that.
argument-hint: "[issue-number] [instructions]"
---

# do-summary

Write an HTML file that explains what a GitHub issue changed.

## Inputs

| Input | If missing |
|---|---|
| Issue number `N` | The number at the end of the current branch name (`backend-base-2` → 2). If the branch name does not end in a number, ask the user. |
| Language of the HTML | Spanish. |
| Reader | Someone who is learning the technologies of the issue. |
| File path | `<parent folder of MAIN>/<repo>-issue-<N>.html`, where `MAIN` is the first folder of `git worktree list`. |

A user instruction has priority over this skill.

The default path is outside the repository, so the file stays out of commits and survives the removal of the worktree. Do not commit the file unless the user asks, because it is reading material and not part of the project.

## Steps

1. Read the issue with `gh issue view <N> --json title,body,url`. If it fails, ask the user for the title, the goal and the issue URL.
2. Find the changes in the first of these sources that gives a result:
   1. The commit of the issue on `develop`: `git log origin/develop -E --grep="^(feat|fix)\(#<N>\):"`.
   2. The branch of the issue, `*-<N>`: `git log origin/develop..<branch>` and `git diff origin/develop...<branch>`, plus the uncommitted changes of its worktree.
   3. `git log --all --grep="#<N>"`.

   If none gives a result, ask the user for the commit range.
3. Read the changed files as they are now. Read from git the deleted files that you need to explain. Take the reasons from the plan of the issue and the wiki, and what was done from the code.
4. Write the file from [template.html](template.html): keep its CSS and script, replace the sections and keep 1 navigation link for each section. Translate the fixed labels of the template into the language of the HTML. If the file already exists, update it.
5. Check the file against the "Review" list. Fix each line that fails and check again, maximum 2 passes.
6. If Google Chrome is installed, take a screenshot of each page into the temporary folder and look at it: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --window-size=1000,2200 --screenshot=<png> "file://<copy.html>"`, with a copy of the file that fixes the page in the script. If Chrome is not installed, say so in the report.
7. Open the file in the browser and report: the path, the pages, what you could not check, what still fails in the review list, and the warnings about future work that are not in the file.

## Pages

| Page | Content |
|---|---|
| Overview | First, under the title, a link to the issue on GitHub. Then the goal, before and after in a diagram, the key ideas with a link to their section in Concepts, and the rest of what the issue added (documentation, configuration, tools) in cards. |
| Concepts | 1 section for each concept of the framework or the tool that appears in the issue, with its diagram and its code. |
| 1 for each area of change | What changed, why, a diagram and the code. Choose the areas from the changed files. |
| How to try it | The commands that show what the issue leaves working. Leave it out if there is nothing to run. |

## Content

- Tell only what the issue implements. Leave out future work and designs that have no code, because the reader takes them as existing. If something that the issue adds is not used yet, say so in 1 sentence.
- Copy the code from the files of the repository. You may shorten it with `...`. Do not invent examples.
- Prefer a diagram to a paragraph for a flow, a hierarchy, a before and after or a comparison. Use the boxes of the template (`flow`, `box`, `arrow`, `card`, `badge`).
- Write short sentences. Define each technical term where it first appears.
- On colored backgrounds, use the main text color, because gray is hard to read.
- Explain each concept in 1 place only, and link to it from the other pages.
- Put each warning that applies today (a port that is specific to 1 machine, missing tests) in a `note` box on its page.

## Review

- Each concept has the same wording in Overview, Concepts and the other pages.
- No page says that something exists if another page says that it does not.
- Each code block and each sample response matches the file that it comes from.
- Each `href="#..."` points to an `id` in the file.
- Each command in "How to try it" works for the final state of the issue.
- No `{{...}}` marker of the template is left.
