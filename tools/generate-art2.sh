#!/bin/bash
# Paints the village, boss and pose sheets listed in prompts2.txt with the Codex CLI image tool. Only makes missing files. Usage: generate-art2.sh [name-prefix]
cd "$(dirname "$0")/.." || exit 1; export ROOT="$PWD"
one(){ IFS='|' read -r name ref prompt <<<"$1"; out="$ROOT/art-src/$name.png"; [ -s "$out" ] || [ -s "${out%.png}.webp" ] && return; dir="$ROOT/art-src/.w-$name"; mkdir -p "$dir"; img=(); [ -n "$ref" ] && img=(-i "$ROOT/art-src/$ref")
 kind="${prompt%% *}"; text="${prompt#* }"
 four="a neat 2 by 2 grid of FOUR full-body drawings of the SAME single character, identical design, colours and size in all four, one per quarter of the picture with wide empty gaps between them"
 walk="top-left standing ready; top-right walking, mid-stride with the front leg far forward and the back leg far behind; bottom-left walking, the opposite step with legs swapped and arms swung the other way; bottom-right a big dramatic attack swing with the weapon"
 case "$kind" in
  POSES) lay="Layout: $four. $text";; DRAGON) lay="Layout: $four. $text";; BOSS) lay="Layout: $four, always facing left: $walk. The character: $text";;
  PAIR) lay="Layout: a neat grid of 4 columns and 2 rows, EIGHT separate full-body drawings with wide empty gaps, each row showing one character four times at the same size: 1 standing ready; 2 walking mid-stride with front leg far forward; 3 walking the opposite step with legs swapped; 4 a big attack swing. $text";;
  VILLAGE) lay="Layout: a neat grid of 3 columns and 2 rows, SIX separate objects with wide empty gaps, each filling its cell, seen straight from the front, slightly from above. Theme: $text";;
  CROWD) lay="Layout: a neat grid of 3 columns and 2 rows, SIX separate full-body characters with wide empty gaps, $text";; esac
 codex exec --skip-git-repo-check -s workspace-write -C "$dir" "Use your built-in image generation tool to make ONE image (1536x1024) and save it as $name.png in the current directory. Do not draw it with code and do not post-process it. $lay Style: richly painted storybook illustration, chunky readable silhouettes, bold dark outlines, spooky but child friendly, no gore. All designs original, not resembling any existing film, TV or game characters. No text or letters. Background must be perfectly flat solid pure green #00FF00 edge to edge, no shadows or ground, nothing touching the borders or each other, and no green anywhere on the subjects." "${img[@]}" </dev/null >"$dir/log.txt" 2>&1
 if [ -s "$dir/$name.png" ]; then mv "$dir/$name.png" "$out"; rm -rf "$dir"; echo "ok $name $(date +%T)"; else echo "FAIL $name"; grep -iE "limit|error" "$dir/log.txt" | tail -2; fi; }
export -f one
grep -n "^${1:-}" tools/prompts2.txt | cut -d: -f1 | xargs -P 5 -n 1 bash -c 'one "$(sed -n "${1}p" tools/prompts2.txt)"' _
