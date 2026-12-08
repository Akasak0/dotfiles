#!/usr/bin/env bash

set -euo pipefail

DOTFILES_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE="$HOME/.config/iterm2"
FILES_DIR="$DOTFILES_DIR/configurations/files"
TARGET_DIR="$FILES_DIR/iterm2"
ITEMS=(AppSupport sockets)

if [[ ! -d "$SOURCE" || -L "$SOURCE" ]]; then
    echo "Error: source directory not found or is a symlink: $SOURCE" >&2
    exit 1
fi

mkdir -p "$TARGET_DIR"

for item in "${ITEMS[@]}"; do
    source_item="$SOURCE/$item"
    target_item="$TARGET_DIR/$item"

    if [[ -L "$source_item" ]]; then
        current_target="$(readlink "$source_item")"
        if [[ "$current_target" == "$target_item" ]]; then
            echo "Already linked: $source_item -> $target_item"
            continue
        fi
    fi

    if [[ ! -e "$source_item" && ! -L "$source_item" ]]; then
        if [[ -e "$target_item" || -L "$target_item" ]]; then
            ln -s "$target_item" "$source_item"
            echo "Completed link: $source_item -> $target_item"
            continue
        fi
        echo "Error: source item not found: $source_item" >&2
        exit 1
    fi

    if [[ -e "$target_item" || -L "$target_item" ]]; then
        echo "Error: destination already exists: $target_item" >&2
        exit 1
    fi

    mv "$source_item" "$target_item"
    if ! ln -s "$target_item" "$source_item"; then
        echo "Error: could not link $source_item; restoring the original item." >&2
        mv "$target_item" "$source_item"
        exit 1
    fi

    echo "Moved: $source_item -> $target_item"
    echo "Created symlink: $source_item -> $target_item"
done
