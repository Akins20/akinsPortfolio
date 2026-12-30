#!/usr/bin/env bash
# Builds assets/wasm/field.wasm from src/wasm/field.c. Only needed after changing the C file; the result is committed.
# Uses the clang on this machine and the linker that ships with Rust, so nothing has to be installed.
set -euo pipefail
cd "$(dirname "$0")/.."
TOOLCHAIN="${WASM_TOOLCHAIN:-$HOME/.rustup/toolchains/stable-aarch64-apple-darwin}"
OUT="$(mktemp -d)"
clang --target=wasm32 -O3 -msimd128 -ffast-math -nostdlib -fvisibility=hidden -c src/wasm/field.c -o "$OUT/field.o"
DYLD_LIBRARY_PATH="$TOOLCHAIN/lib" "$TOOLCHAIN/lib/rustlib/aarch64-apple-darwin/bin/rust-lld" -flavor wasm \
  --no-entry --strip-all "$OUT/field.o" -o assets/wasm/field.wasm
rm -r "$OUT"
wc -c assets/wasm/field.wasm
