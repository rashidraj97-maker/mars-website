# Instagram auto-posting: one-time setup

Every new blog article is posted to Instagram (@marstrainingandsolution) by `.github/workflows/instagram.yml`
using the official Instagram API. Nothing is posted until the steps below are done.

1. **Make the Instagram account a Business account** (free). Instagram app > Settings > Account type and tools >
   Switch to professional account > Business > category **Education**. (Skip if it already says Business.)
2. **Create a Meta app.** On a computer, open https://developers.facebook.com/apps, log in with Facebook,
   click **Create app**, name it `MARS Blog Poster`, choose the use case
   **Manage messaging & content on Instagram**, and finish.
3. **Connect Instagram and copy the key.** In the app, open **Instagram > API setup with Instagram business login**.
   Under *Generate access tokens* click **Add account**, log in as `marstrainingandsolution` and allow access.
   Then click **Generate token** next to the account, tick the box, and copy the long key.
   If Instagram shows a tester invite: Instagram > Settings > Website permissions > Apps and websites > Tester invites > Accept.
4. **Save the key in GitHub.** https://github.com/rashidraj97-maker/mars-website/settings/secrets/actions >
   **New repository secret**: Name `IG_TOKEN`, Secret = the key. Never paste the key anywhere else.
5. **Let the key renew itself** (Instagram keys last 60 days; the workflow renews them daily).
   https://github.com/settings/personal-access-tokens/new > Repository access: *Only select repositories* > `mars-website`
   > Permissions > Repository permissions > **Secrets: Read and write** > Generate. Save it as a second secret named
   `GH_SECRETS_PAT` (same page as step 4).
6. **Test.** GitHub > Actions > *Instagram blog posts* > **Run workflow**, enter a blog slug
   (e.g. `mis-course-skills-tools-careers`) and run. The post appears on Instagram in about 5 minutes.

From then on, each new article (dated on or after `start` in `tools/ig/config.json`) is posted automatically
a few minutes after it goes live, with a branded card, the article link and hashtags.
Posted articles are listed in `tools/ig/posted.json`.
