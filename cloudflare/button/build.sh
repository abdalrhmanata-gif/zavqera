#!/bin/sh
# Makes the file that https://button.zavqera.com/recipe-button.js serves, from
# apps/web/public/recipe-button.js, and notes which source it came from.
set -e
cd "$(dirname "$0")"
SOURCE=../../apps/web/public/recipe-button.js
npx --yes esbuild@0.25.12 "$SOURCE" --minify --charset=utf8 --target=es2020 --supported:template-literal=false --legal-comments=inline --outfile=recipe-button.js --allow-overwrite
sha256sum < "$SOURCE" | cut -d' ' -f1 > source.sha256
sha256sum recipe-button.js
