import { basename } from 'node:path';

export const sheets = new Map([
  ['walk-mz', { file: '$walk-48x48-144x192.png', columns: 3, rows: 4, cell: 48, walk: true, single: true }],
  ['actors8-mz', { file: 'actors8-48x48-576x384.png', columns: 12, rows: 8, cell: 48, walk: true, single: false }],
  ['face-mz', { file: 'faces-144x144-576x288.png', columns: 4, rows: 2, cell: 144 }],
  ['sv-mz', { file: 'sv-battler-64x64-576x384.png', columns: 9, rows: 6, cell: 64 }],
  ['walk-vxace', { file: 'vxace-$walk-32x32-96x128.png', columns: 3, rows: 4, cell: 32, walk: true, single: true }],
]);

export function validateSheet(file, image, type) {
  const spec = sheets.get(type);
  if (!spec) throw new Error('Select a valid --type. See --help.');
  if (!image.hasAlpha) throw new Error('The PNG must have an alpha channel or indexed transparency.');
  const name = basename(file);
  if (!/\.png$/i.test(name)) throw new Error('The sheet filename must end in .png.');
  const exactVxAceTemplate = type === 'walk-vxace' && name === spec.file &&
    image.width === spec.columns * spec.cell && image.height === spec.rows * spec.cell;
  const stem = exactVxAceTemplate ? name.slice('vxace-'.length, -4) : name.slice(0, -4);
  const [, prefix, ordinaryName] = stem.match(/^([!$]*)(.*)$/);
  if (!ordinaryName || /[!$]/.test(ordinaryName) || new Set(prefix).size !== prefix.length) {
    throw new Error('Use each $ or ! marker at most once, at the start of the filename.');
  }
  if (!spec.walk && prefix) throw new Error('Face and side-view battler sheets do not use $ or ! prefixes.');
  if (spec.single && !prefix.includes('$')) throw new Error('Single-character walk sheets require a leading $ marker.');
  if (spec.walk && !spec.single && prefix.includes('$')) throw new Error('Eight-character walk sheets must omit the $ marker.');

  const { width, height } = image;
  const expectedWidth = spec.columns * spec.cell;
  const expectedHeight = spec.rows * spec.cell;
  if (width % spec.columns || height % spec.rows) {
    throw new Error('PNG dimensions ' + width + '×' + height + ' must divide evenly into ' +
      spec.columns + ' columns and ' + spec.rows + ' rows.');
  }
  if (!spec.walk && (width !== expectedWidth || height !== expectedHeight)) {
    throw new Error('Expected ' + expectedWidth + '×' + expectedHeight + ' px for ' + type + '.');
  }
  return {
    columns: spec.columns, rows: spec.rows, cellWidth: width / spec.columns,
    cellHeight: height / spec.rows, standard: width === expectedWidth && height === expectedHeight,
    groundAligned: prefix.includes('!'), engineFilename: exactVxAceTemplate ? name.slice('vxace-'.length) : name,
  };
}
