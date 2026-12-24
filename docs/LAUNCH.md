# Launching to stamped.work

The live Vercel project is `main-website`. It has no Git link and `vercel.json` keeps `main` from deploying, so a launch is always done by hand. All its settings (database, mail, sessions, admin address) are already in Vercel. The preview project `stamped-preview` is separate and is never promoted.

1. **Copy the committed site to a clean folder.** `git archive HEAD app components lib public prisma scripts styles middleware.ts next.config.ts package.json package-lock.json postcss.config.mjs tsconfig.json vercel.json` leaves out the design library, the private `external` folder and local files. Point the folder at `main-website`. Never set `SITE_PREVIEW` there: it hides the site from search.
2. **Build it without giving it the domain:** `vercel deploy --prod --skip-domain`. It runs with the real settings and database while visitors still see the old site.
3. **Check that build:** every page, all published articles, the case studies page, old addresses, no `noindex`, and admin sign-in. Send one test enquiry and confirm both the email and the admin inbox.
4. **Switch over:** `vercel promote <that deployment>`. This moves stamped.work, usually within a minute.
5. **Check stamped.work**, then `npm run indexnow:submit` and resubmit the sitemap in Google Search Console.
6. **Merge the pull request**, so `main` matches what is live.

**Way back:** `vercel rollback <previous deployment>`. Before the December 2026 launch that is `main-website-fy7zlf56b-vinayak-raizadas-projects.vercel.app`. The launch changes no database tables, so the old version keeps working.
