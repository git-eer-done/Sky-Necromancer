#!/bin/bash
# Regenerates any missing image in art-src/ using the Codex CLI image tool. Delete a PNG and rerun to redo it.
cd "$(dirname "$0")/.." ; ROOT="$PWD"
one(){ IFS='|' read -r name size prompt <<<"$1"; out="$ROOT/art-src/$name.png"; [ -s "$out" ] && return
 dir="$ROOT/art-src/.w-$name"; mkdir -p "$dir"; img=(); [[ "$prompt" == *attached* || "$prompt" == @hero* ]] && img=(-i "$ROOT/art-src/hero.png"); prompt="${prompt#@hero.png }"
 bg="Background must be perfectly flat solid pure green #00FF00 edge to edge, no shadows or ground, nothing touching the borders, and no green anywhere on the subjects."
 [[ "$prompt" == SCENE* || "$prompt" == TEXTURE* ]] && bg=""
 codex exec --skip-git-repo-check -s workspace-write -C "$dir" "Use your built-in image generation tool to make ONE image ($size) and save it as $name.png in the current directory. Do not draw it with code and do not post-process it. $prompt Style: richly painted storybook illustration, chunky readable silhouettes, bold dark outlines, spooky but child friendly, no gore. All designs original, not resembling any existing film, TV or game characters. No text or letters. $bg" "${img[@]}" </dev/null >"$dir/log.txt" 2>&1
 if [ -s "$dir/$name.png" ]; then mv "$dir/$name.png" "$out"; rm -rf "$dir"; echo "ok $name"; else echo "FAIL $name"; tail -3 "$dir/log.txt"; fi; }
export -f one; export ROOT
seq 1 $(wc -l < tools/prompts.txt) | xargs -P 7 -n 1 bash -c 'one "$(sed -n "${1}p" tools/prompts.txt)"' _
