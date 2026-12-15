# Portfolio

The Astro app builds from three JSON files in a separate content repository. The local copies in [src/content](src/content/) provide the bundled fallback. The build tries the configured GitHub branch, then a validated local cache, then the bundled snapshot. Check the build log for the source used.

## Deploy content updates

1. Create the public GitHub repository `rishikesh-dev/portfolio-content`. Copy `profile.json`, `projects.json`, and `skills.json` from [src/content](src/content/) into that repository's **root** and commit them to `main`.
2. Copy [the content push workflow](docs/content-repo-deploy.yml) into the content repository as `.github/workflows/deploy-portfolio.yml`. If the content branch differs from `main`, update both the workflow's push branch and `CONTENT_BRANCH`.
3. In the Vercel project, open **Settings → Git → Deploy Hooks**. Create one hook targeting the portfolio **application repository's production branch** and copy its complete URL. [Vercel deploy hook documentation](https://vercel.com/docs/deploy-hooks)
4. In **both** GitHub repositories, open **Settings → Secrets and variables → Actions → New repository secret**. Add a secret named `VERCEL_DEPLOY_HOOK` containing that same complete Vercel URL. Treat the URL like a password.
5. In **Vercel → Project Settings → Environment Variables**, add these variables for **Production**. Include **Preview** too if preview deployments should pull the same content.

   | Variable | Value |
   | --- | --- |
   | `CONTENT_REPO` | `rishikesh-dev/portfolio-content` |
   | `CONTENT_BRANCH` | `main` |
   | `GITHUB_TOKEN` | A fine-grained GitHub personal access token with public read-only repository access. Choose **Public Repositories (read-only)** and grant no write permissions. Public content also builds without a token, subject to GitHub's unauthenticated limits. |

   Add `GITHUB_TOKEN` in Vercel so the Astro build can use it. Each GitHub workflow only needs the `VERCEL_DEPLOY_HOOK` secret. [GitHub token setup](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) · [Vercel environment variables](https://vercel.com/docs/environment-variables)
6. Push the application branch containing [the daily workflow](.github/workflows/daily-rebuild.yml). It queues a rebuild daily at **02:23 UTC (07:53 IST)** once the workflow is on the application repository's default branch. To verify setup, run **Rebuild portfolio on content updates → Run workflow** in the content repository. In Vercel, confirm the deployment succeeds and the build logs report `Portfolio content source: remote`. After setup, pushing any of the three JSON files queues a deployment automatically. Allow roughly a minute for a typical build, plus any queue time. [GitHub scheduled workflow behavior](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

## Reuse this portfolio for another person

1. Fork or clone the application repository. Create a separate public content repository and copy the three starter JSON files into its root.
2. Edit `profile.json` for the new person's name, email, links, section copy, and canonical production URL. Edit `projects.json` in display order and set `featured` on the first project that should use the large card. Supply screenshots for that card. Edit `skills.json` for their actual packages.
3. Copy the edited JSON files back to the application's `src/content/` as its bundled fallback. Replace `src/data/pubspec.yaml` with the real package constraints for the packages listed in `skills.json`. Replace the resume, screenshots, and social preview in `public/` and update the JSON paths, or use the correct public asset URLs. Check that the resume link points to a downloadable file.
4. Import the application repository into Vercel as an Astro project. Repeat the deploy setup above with that person's content repository and branch. Create a **new** deploy hook for the new Vercel project and use it in both of the new repositories.
5. With Node.js 22.12 or later, run `npm ci`, then `npm run build` in the application repository to validate the content and skills. Run `npm run preview` to inspect the generated site. For local builds pointed at the new remote, export `CONTENT_REPO` and `CONTENT_BRANCH`. Keep any token in your shell environment or Vercel secrets.
6. Push a content edit and verify Vercel builds from the new remote repository. After changing the production domain, update `profile.json` in both the content repository and the bundled snapshot.
