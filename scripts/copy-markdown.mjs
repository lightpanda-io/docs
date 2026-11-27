// Copies the MDX source of every docs page next to its HTML, for AI agents.
//
// a/b.mdx -> out/a/b.md, a/index.mdx -> out/a.md. Generated references are
// inlined (see inline-generated.mjs). Runs in postbuild, after the export has
// produced ./out.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inlineGenerated } from '../inline-generated.mjs'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const contentDir = join(root, 'src/content')
const outDir = join(root, 'out')

let count = 0
for (const entry of await readdir(contentDir, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.mdx')) continue
  const file = join(entry.parentPath, entry.name)
  const route = relative(contentDir, file)
    .replace(/\.mdx$/, '')
    .replace(/(^|\/)index$/, '')
  const dest = join(outDir, `${route || 'index'}.md`)
  await mkdir(dirname(dest), { recursive: true })
  await writeFile(dest, await inlineGenerated(await readFile(file, 'utf8'), file))
  count++
}

console.log(`copy-markdown: wrote ${count} Markdown files to ${outDir}`)
