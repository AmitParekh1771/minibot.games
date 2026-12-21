import fs from 'fs';
import path from 'path';
import { build } from 'tsup';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

// 1. Parse arguments passed to the script
const { values, positionals } = parseArgs({
  options: {
    watch: { type: 'boolean', short: 'w', default: false },
    prod: { type: 'boolean', default: false },
  },
  allowPositionals: true,
});

const ROOT_DIR = path.join(fileURLToPath(import.meta.url), '../../');
const config = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'minibot.json'), 'utf-8'));

async function run() {
  if (positionals.length === 0) {
    console.error("Error: No plugin specified.");
    process.exit(1);
  }
  
  const [pluginName] = positionals;
  const pluginMeta = config.plugins[pluginName];
  
  if (!pluginMeta) {
    console.error(`Error: Plugin "${pluginName}" not found in minibot.json.`);
    process.exit(1);
  }
  
  await build({
    entry: pluginMeta.entry,
    outDir: pluginMeta.outDir,
    format: ['esm'],
    splitting: false,
    external: pluginMeta.externals,
    treeShake: true,
    minify: values.prod,
    watch: values.watch && [pluginMeta.sourceRoot],
    target: 'es2022'
  });

}

run();