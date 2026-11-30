import { siteDetails } from '@lightpanda/common/data/siteDetails'
import { normalizePages } from 'nextra/normalize-pages'
import { getPageMap } from 'nextra/page-map'

// Generates /docs/llms.txt (https://llmstxt.org): one section per sidebar
// entry, in _meta.ts order, listing each page with its link and description.
// The website's llms.ts merges this file into lightpanda.io/llms.txt.

export const dynamic = 'force-static'

type SidebarItem = ReturnType<typeof normalizePages>['directories'][number]

const docsUrl = `${siteDetails.siteUrl}/docs`

// Markdown copy of a page, written at build time by scripts/copy-markdown.mjs
function markdownUrl(route: string): string {
  if (route === '/') return `${docsUrl}/index.md`
  return `${docsUrl}${route}.md`
}

// Returns one "- [title](url): description" line per page under `item`.
// A folder gives the lines of its pages; an item without front matter
// (an external link, like "Back to website") gives none.
function listPages(item: SidebarItem): string[] {
  if (item.children?.length) return item.children.flatMap(listPages)
  if (!item.frontMatter) return []

  const title = item.frontMatter.title ?? item.title
  const description = item.frontMatter.description
  const link = `- [${title}](${markdownUrl(item.route)})`
  return [description ? `${link}: ${description}` : link]
}

export async function GET() {
  const { directories } = normalizePages({ list: await getPageMap(), route: '/' })
  const homePage = directories.find(item => item.route === '/')
  const summary = homePage?.frontMatter?.description ?? siteDetails.metadata.description

  const lines = ['# Lightpanda documentation', '', `> ${summary}`]
  for (const item of directories) {
    const pages = listPages(item)
    if (!pages.length) continue
    lines.push('', `## ${item.title}`, '', ...pages)
  }

  return new Response(`${lines.join('\n')}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
