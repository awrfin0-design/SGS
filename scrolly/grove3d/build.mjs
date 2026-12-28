// Bundle the 3D prairie. Needs: npm i three@0.170.0 esbuild @dgreenheck/ez-tree@1.1.0
// Usage: node build.mjs <folder that has node_modules> <out.js>
import { createRequire } from "module"; import path from "path"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), nm = path.resolve(process.argv[2]), out = path.resolve(process.argv[3]);
const { build } = createRequire(nm + "/x.js")("esbuild"); const lib = nm + "/node_modules/@dgreenheck/ez-tree/src/lib";
await build({ entryPoints: [here + "/main.js"], outfile: out, bundle: true, minify: true, format: "iife", target: "es2020", legalComments: "none", nodePaths: [nm + "/node_modules"], alias: { "ez-tree-lib": lib },
  loader: { ".jpg": "dataurl", ".webp": "dataurl" }, plugins: [{ name: "own-textures", setup(b) { // the library inlines 4 MB of textures; only the ones in ./assets are used
    b.onLoad({ filter: /ez-tree\/src\/lib\/textures\.js$/ }, () => ({ contents: "export const getBarkTexture=()=>null;export const getLeafTexture=()=>null;" })); } }],
  banner: { js: "/*! SGS prairie scene. Includes three.js r170 (MIT, three.js authors) and ez-tree (MIT, Daniel Greenheck). Skies: Poly Haven, CC0. */" } });
