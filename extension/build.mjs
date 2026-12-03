import * as esbuild from "esbuild";
import {cp, mkdir, rm } from "node:fs/promises";

await rm("dist", {recursive: true, force: true });
await mkdir("dist", {recursive: true });

await esbuild.build({
  entryPoints: [
    "src/llama-block-hn.ts",
    "src/llama-block-lobsters.ts",
    "src/controls.ts",
  ],
  outdir: "dist",
  bundle: true,
  format: "iife",
  platform: "browser",
  target: "firefox115",
  sourcemap: true
});

await cp("public", "dist", {recursive: true});
