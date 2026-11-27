// The reference pages import a generated .mdx file as a component
// (`import McpTools from '../../generated/mcp-tools.mdx'`, then `<McpTools />`).
// For the Markdown copies and the Copy page button, drop that import and put
// the file's content in place of the tag. `file` is the page's path, which
// the import resolves against.
import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

/**
 * @param {string} source MDX source of a page
 * @param {string} file path of that page
 * @returns {Promise<string>}
 */
export async function inlineGenerated(source, file) {
  let text = source
  for (const [line, name, path] of source.matchAll(/^import (\w+) from '(\.[^']+\.mdx)'\n/gm)) {
    const content = (await readFile(resolve(dirname(file), path), 'utf8')).trim()
    text = text.replace(line, '').replaceAll(`<${name} />`, () => content)
  }
  return text
}
