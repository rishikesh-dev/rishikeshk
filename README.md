# Rishikesh K · Flutter Developer

My personal portfolio. It features Journeo and my other Flutter projects, along with my skills, resume, and contact details.

[Live portfolio](https://rishikeshk.vercel.app)

## Local development

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Run `npm run build` to validate the content and generate the static site. Use `npm run preview` to review that build locally.

## Content

- `profile.json` holds my profile, links, and page metadata.
- `projects.json` controls the featured project and the order of the project grid.
- `skills.json` controls the package list and comments. Version constraints come from Journeo's snapshot at `src/data/pubspec.yaml`.

The configured content source is `rishikesh-dev/portfolio-content` on `main`. Astro reads and validates the JSON at build time. If the remote source is unavailable or invalid, it tries the last valid cache and then the bundled [src/content](src/content/) snapshot. The build log identifies the source used.

## Deployment

`main` is the production branch. Use Vercel Preview deployments to review changes on other branches.

- In Vercel, set `CONTENT_REPO=rishikesh-dev/portfolio-content` and `CONTENT_BRANCH=main` for the environments that should pull remote content. `GITHUB_TOKEN` is optional for public data and should have read-only access.
- The [daily rebuild workflow](.github/workflows/daily-rebuild.yml) calls the Vercel deploy hook at 02:23 UTC (07:53 IST). Store the hook URL in the application's GitHub Actions secrets as `VERCEL_DEPLOY_HOOK`.
- To rebuild on content edits, place the [push workflow](docs/content-repo-deploy.yml) at `.github/workflows/deploy-portfolio.yml` in the content repo and set the same Actions secret there. The three JSON files belong at that repository's root.
