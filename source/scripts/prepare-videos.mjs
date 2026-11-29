import { readdir, readFile, writeFile } from 'node:fs/promises';
const folder = new URL('../public/videos/', import.meta.url);
async function restore(stem, extension) {
  const prefix = `${stem}-part-`;
  const names = (await readdir(folder)).filter(name => name.startsWith(prefix) && name.endsWith('.bin')).sort();
  if (!names.length) throw new Error(`Video parts are missing: ${stem}`);
  const parts = await Promise.all(names.map(name => readFile(new URL(name, folder))));
  await writeFile(new URL(`${stem}.${extension}`, folder), Buffer.concat(parts));
}
await restore('motion', 'mp4');
await restore('midea-countdown', 'mov');
