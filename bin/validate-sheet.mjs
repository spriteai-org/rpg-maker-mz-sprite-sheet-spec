#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { decodePng } from '../src/png.mjs';
import { sheets, validateSheet } from '../src/spec.mjs';

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { type: { type: 'string' }, help: { type: 'boolean', short: 'h' } },
  });
  if (values.help) {
    console.log('Usage: validate-sheet <sheet.png> --type ' + [...sheets.keys()].join(' | '));
  } else {
    if (positionals.length !== 1) throw new Error('Supply exactly one PNG filename. See --help.');
    if (!sheets.has(values.type)) throw new Error('Select a valid --type. See --help.');
    const [file] = positionals;
    const image = decodePng(readFileSync(file));
    const result = validateSheet(file, image, values.type);
    console.log([
      'OK', values.type, image.width + '×' + image.height + ' px',
      result.columns + '×' + result.rows + ' cells of ' + result.cellWidth + '×' + result.cellHeight + ' px',
      result.standard ? 'standard dimensions' : 'custom walk dimensions',
      result.groundAligned ? 'no vertical shift / bush transparency (!)' : '',
    ].filter(Boolean).join(' | '));
    if (values.type === 'walk-vxace' && file.split(/[\\/]/).pop() === sheets.get('walk-vxace').file) {
      console.log('For the engine import, name this template ' + result.engineFilename + '.');
    }
  }
} catch (error) {
  console.error('validate-sheet: ' + error.message);
  process.exitCode = 1;
}
