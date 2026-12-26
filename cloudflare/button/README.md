# button.zavqera.com

The one file that recipe sites load for the shopping list button. It is a
Cloudflare Worker named `zavqera-button` with static files only, on the custom
domain button.zavqera.com. Requests for static files are free there; on our own
host every page view of every blog would cost credits.

After a change to `apps/web/public/recipe-button.js`:

1. `node tool/recipe-button-pages.mjs` in apps/web.
2. `cloudflare/button/build.sh`.
3. Upload `recipe-button.js`, `_headers` and `_redirects` to the Worker. A push
   to GitHub does not do it.
4. Compare the checksum of the live file with this one.

Blogs have the change within an hour, and a mistake as well. No tracking in it.
`zavqera.com/recipe-button.js` keeps working and changes with a deploy.
