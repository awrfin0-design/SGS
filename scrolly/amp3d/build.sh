#!/bin/sh
# Bundle the 3D amphitheater (needs: npm i three@0.170.0 esbuild in this folder or a scratch copy).
npx esbuild "$(dirname "$0")/main.js" --bundle --minify --format=iife --target=es2020 --legal-comments=none \
  --banner:js="/*! SGS amphitheater scene. Includes three.js r170 (MIT License, Copyright 2010-2024 three.js authors). Models/HDRIs: Poly Haven, CC0. */" \
  --outfile="$(dirname "$0")/../../website/assets/amp3d.js"
