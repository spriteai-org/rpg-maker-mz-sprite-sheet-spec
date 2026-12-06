#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import { encodePng } from '../src/png.mjs';
import { sheets } from '../src/spec.mjs';

const directory = new URL('../templates/', import.meta.url);
mkdirSync(directory, { recursive: true });
for (const { file, columns, rows, cell } of sheets.values()) {
  const width = columns * cell;
  const height = rows * cell;
  const data = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const outer = x === 0 || y === 0 || x === width - 1 || y === height - 1;
      if (!outer && x % cell !== 0 && y % cell !== 0) continue;
      const index = (y * width + x) * 4;
      data.set([105, 151, 231, outer ? 96 : 64], index);
    }
  }
  writeFileSync(new URL(file, directory), encodePng({ width, height, data }));
  console.log(file + ' ' + width + '×' + height);
}
