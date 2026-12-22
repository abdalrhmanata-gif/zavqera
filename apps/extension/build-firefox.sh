#!/bin/sh
# Packs the same source for Firefox Add-ons. Only the manifest differs:
# Firefox has a background page instead of a service worker, and wants an id
# and a statement about the data that leaves the browser.
set -e
cd "$(dirname "$0")"
version=$(node -p "require('./src/manifest.json').version")
rm -rf dist/firefox && mkdir -p dist && cp -r src dist/firefox
node -e '
const fs = require("fs");
const file = "dist/firefox/manifest.json";
const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
manifest.background = { scripts: ["core.js", "background.js"] };
manifest.browser_specific_settings = { gecko: { id: "extension@zavqera.com", strict_min_version: "140.0", data_collection_permissions: { required: ["websiteContent"] } }, gecko_android: { strict_min_version: "142.0" } };
fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + "\n");
'
rm -f "dist/zavqera-firefox-$version.zip"
(cd dist/firefox && zip -qr -X "../zavqera-firefox-$version.zip" . -x '.*')
echo "dist/zavqera-firefox-$version.zip"
