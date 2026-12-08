# KTX compression failure reporting

This branch addresses [glTF Transform issue #1881](https://github.com/donmccurdy/glTF-Transform/issues/1881).

With KTX-Software 4.4.2, compressing a glTF asset with a 64 x 64 CMYK JPEG can cause
`ktx create` to fail with `JPGD_UNSUPPORTED_COLORSPACE`. Previously, both
`etc1s` and `uastc` could report that error, write the asset with its original
texture, and exit successfully.

The transform now reports a failure after all texture jobs finish and the
normal cleanup runs. The CLI exits with status 1 before writing output. The
per-texture error still includes the KTX diagnostic.

## Verification

Run the CLI regression tests after building the workspaces.

```sh
node --test packages/cli/test/toktx.test.ts
```

Both regression cases failed before the patch and passed after it. The full
Node test suite passed all 414 tests. A Windows check with the real KTX 4.4.2
binary confirmed exit status 1 for the CMYK fixture and successful compression
for the RGB control in both modes.

Codex assisted with the patch and verification.
