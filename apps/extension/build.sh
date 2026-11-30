#!/bin/sh
# Packs apps/extension/src into the zip the Chrome Web Store and Edge Add-ons
# accept: manifest.json at the root of the archive.
set -e
cd "$(dirname "$0")"
version=$(node -p "require('./src/manifest.json').version")
mkdir -p dist
rm -f "dist/zavqera-extension-$version.zip"
(cd src && zip -qr -X "../dist/zavqera-extension-$version.zip" . -x '.*')
echo "dist/zavqera-extension-$version.zip"
