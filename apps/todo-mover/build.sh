#!/bin/sh
# Packs src into the zip the Chrome Web Store and Edge Add-ons accept.
set -e
cd "$(dirname "$0")"
node tool/build-locales.mjs
version=$(node -p "require('./src/manifest.json').version")
mkdir -p dist
rm -f "dist/shared-list-mover-$version.zip"
(cd src && zip -qr -X "../dist/shared-list-mover-$version.zip" . -x '.*')
echo "dist/shared-list-mover-$version.zip"
