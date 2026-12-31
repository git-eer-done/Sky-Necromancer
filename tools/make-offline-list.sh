#!/bin/bash
# Rewrites the file list in sw.js from what is really in the project. Usage: make-offline-list.sh 2.0.0
cd "$(dirname "$0")/.." || exit 1
list=$(find assets css js vendor -type f ! -name '*LICENSE*' ! -name '.*' | LC_ALL=C sort | sed "s/.*/'&'/" | paste -sd, -)
V="$1" L="'./','index.html','manifest.webmanifest',$list" perl -0pi -e "s/const VERSION = '[^']*'/const VERSION = 'sky-\$ENV{V}'/; s/const FILES = \[.*?\];/const FILES = [\$ENV{L}];/s" sw.js
grep -o "'assets\|'js\|'vendor\|'css" sw.js | sort | uniq -c; grep VERSION sw.js | head -1
