# Issue tracker: GitHub

Issues and specs for this repo live as GitHub issues. Use the `gh` CLI for all operations.

## Conventions

- **Create an issue**: `gh issue create --title "..." --body "..."`.
- **Read an issue**: `gh issue view <number> --json number,title,body,labels,comments`.
- **List issues**: `gh issue list --state open --json number,title,body,labels,comments`.
- **Comment**: `gh issue comment <number> --body "..."`
- **Apply/remove labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Close**: `gh issue close <number> --comment "..."`

The repository is `polawatHuang/wedding`; `gh` can infer it from the configured git remote.

## Pull requests

Pull requests are not a triage surface.

## Publishing specs and tickets

When an engineering skill says "publish to the issue tracker", create a GitHub issue.
When a skill says "fetch the relevant ticket", use `gh issue view <number>`.
