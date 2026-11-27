import { siteDetails } from '@lightpanda/common/data/siteDetails'
import type { Metadata } from 'next'
import { generateStaticParamsFor, importPage } from 'nextra/pages'
import { DocsAutoJsonLd } from '@/components/lightpanda/DocsAutoJsonLd'
import { inlineGenerated } from '../../../inline-generated.mjs'
import { useMDXComponents as getMDXComponents } from '../../mdx-components'

type PageProps = {
  params: Promise<{
    mdxPath: string[]
  }>
}

export const generateStaticParams = generateStaticParamsFor('mdxPath')

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params
  const { metadata } = await importPage(params.mdxPath)

  const title = `${metadata.title} - Documentation | ${siteDetails.siteName}`
  const description = metadata.description ?? siteDetails.metadata.description
  const url = `${siteDetails.siteUrl}/docs/${(metadata.filePath as string).replace('.mdx', '').replace('src/content/', '')}`
  // MDX source copied by scripts/copy-markdown.mjs.
  const route = (metadata.filePath as string)
    .replace('src/content/', '')
    .replace(/\.mdx$/, '')
    .replace(/(^|\/)index$/, '')
  const markdownUrl = `${siteDetails.siteUrl}/docs/${route || 'index'}.md`

  return {
    ...metadata,
    title,
    description,
    generator: siteDetails.siteGenerator,
    keywords: siteDetails.metadata.keywords,
    openGraph: {
      ...siteDetails.metadata.opengraph,
      title,
      description,
      url,
    },
    twitter: { ...siteDetails.metadata.twitter, title, description },
    robots: siteDetails.metadata.robots,
    alternates: { types: { 'text/markdown': markdownUrl } },
  }
}

const Wrapper = getMDXComponents({}).wrapper

export default async function Page(props: PageProps) {
  const params = await props.params
  const result = await importPage(params.mdxPath)
  const { default: MDXContent, toc, metadata } = result
  const filePath = (metadata.filePath as string) ?? ''
  const sourceCode = await inlineGenerated(result.sourceCode, filePath)
  return (
    <>
      {filePath && (
        <DocsAutoJsonLd
          title={metadata.title?.toString() ?? ''}
          description={metadata.description?.toString() ?? ''}
          filePath={filePath}
        />
      )}
      <Wrapper toc={toc} metadata={metadata} sourceCode={sourceCode}>
        <MDXContent {...props} params={params} />
      </Wrapper>
    </>
  )
}
