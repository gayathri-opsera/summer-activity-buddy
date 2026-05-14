# Contributing to Summer Activity Buddy

Thank you for your interest in contributing! This is an open-source, MIT-licensed project.

## Code of Conduct

Be kind, inclusive, and respectful. This project serves children and families.

## Getting Started

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Follow the setup guide in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)

## Code Style

- TypeScript strict mode — no `any` without justification
- Run `npm run lint` and `npm run typecheck` before committing
- All new source files need a corresponding `*.test.ts(x)` file
- Keep files under 500 lines; extract helpers when needed

## Pull Request Process

1. Ensure all tests pass: `npm test`
2. Ensure lint is clean: `npm run lint`
3. Describe what changed and why in the PR description
4. Reference any related issue numbers
5. PRs require at least one maintainer approval

## License Requirements

By contributing, you agree your contributions are licensed under MIT.
All dependencies must use OSI-approved licenses compatible with MIT.
Run `npm run license-check` to verify before submitting a PR.

## Sensitive Data

- Never commit `.env` files, API keys, or credentials
- No analytics, tracking, or advertising code — COPPA compliance is non-negotiable
- City/region data must always be encrypted before storage

## Reporting Issues

Open a GitHub Issue with:
- A clear description of the bug or feature request
- Steps to reproduce (for bugs)
- Browser and OS information
