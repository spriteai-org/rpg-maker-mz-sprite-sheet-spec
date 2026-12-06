import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { decodePng, encodePng } from '../src/png.mjs';
import { validateSheet } from '../src/spec.mjs';

const cli = fileURLToPath(new URL('../bin/validate-sheet.mjs', import.meta.url));
const validate = (file, type, cwd) => spawnSync(process.execPath, [cli, file, '--type', type], { cwd, encoding: 'utf8' });
const expected = [
  ['walk-mz', '$walk-48x48-144x192.png', 144, 192, 48],
  ['actors8-mz', 'actors8-48x48-576x384.png', 576, 384, 48],
  ['face-mz', 'faces-144x144-576x288.png', 576, 288, 144],
  ['sv-mz', 'sv-battler-64x64-576x384.png', 576, 384, 64],
  ['walk-vxace', 'vxace-$walk-32x32-96x128.png', 96, 128, 32],
];

for (const [type, file, width, height, cell] of expected) {
  test(type + ' template has exact size, clear cells and a faint grid', () => {
    const path = fileURLToPath(new URL('../templates/' + file, import.meta.url));
    const image = decodePng(readFileSync(path));
    const alphaAt = (x, y) => image.data[(y * width + x) * 4 + 3];
    assert.deepEqual([image.width, image.height, image.hasAlpha], [width, height, true]);
    assert.equal(alphaAt(1, 1), 0);
    assert.ok(alphaAt(cell, 1) > 0 && alphaAt(cell, 1) < 128);
    assert.ok(alphaAt(1, cell) > 0 && alphaAt(1, cell) < 128);
    const result = validate(path, type);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /standard dimensions/);
    if (type === 'walk-vxace') assert.match(result.stdout, /name this template \$walk/);
  });
}

test('accepts a tall narrow walk sheet and both supported flag orders', () => {
  for (const name of ['!$Hero.png', '$!Hero.png']) {
    const result = validateSheet(name, { width: 144, height: 256, hasAlpha: true }, 'walk-mz');
    assert.deepEqual([result.cellWidth, result.cellHeight, result.groundAligned, result.standard], [48, 64, true, false]);
  }
  const team = validateSheet('!Doors.png', { width: 576, height: 384, hasAlpha: true }, 'actors8-mz');
  assert.equal(team.groundAligned, true);
});

test('rejects missing, duplicated or misplaced markers and rejects missing alpha', () => {
  const rgba = { width: 144, height: 192, hasAlpha: true };
  for (const name of ['Hero.png', 'Hero$.png', '$$Hero.png']) {
    assert.throws(() => validateSheet(name, rgba, 'walk-mz'), /marker/);
  }
  assert.throws(() => validateSheet('$Team.png', rgba, 'actors8-mz'), /must omit/);
  assert.throws(() => validateSheet('$Hero.png', { ...rgba, hasAlpha: false }, 'walk-mz'), /alpha/);
  assert.throws(() => validateSheet('Heroes.png', { ...rgba, width: 580, height: 288 }, 'face-mz'), /Expected 576/);
});

test('documented CLI invocation uses exit 0 for valid files and exit 1 for invalid files', () => {
  const directory = mkdtempSync(join(tmpdir(), 'rpg-sheet-test-'));
  function sample(name, width, height) {
    writeFileSync(join(directory, name), encodePng({ width, height, data: Buffer.alloc(width * height * 4) }));
  }
  try {
    sample('$Hero.png', 144, 192);
    sample('HeroFaces.png', 576, 288);
    sample('HeroSV.png', 576, 384);
    sample('Hero.png', 144, 192);
    sample('$Wrong.png', 145, 192);
    for (const [file, type] of [['$Hero.png', 'walk-mz'], ['HeroFaces.png', 'face-mz'], ['HeroSV.png', 'sv-mz']]) {
      const result = validate(file, type, directory);
      assert.equal(result.status, 0, result.stderr);
    }
    assert.match(validate('Hero.png', 'walk-mz', directory).stderr, /leading \$/);
    assert.equal(validate('Hero.png', 'walk-mz', directory).status, 1);
    assert.equal(validate('$Wrong.png', 'walk-mz', directory).status, 1);
    writeFileSync(join(directory, '$Corrupt.png'), Buffer.from('not a PNG'));
    assert.equal(validate('$Corrupt.png', 'walk-mz', directory).status, 1);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
