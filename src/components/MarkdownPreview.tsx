import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '@/lib/utils'

type Props = { source: string; className?: string }

export function MarkdownPreview({ source, className }: Props) {
  return (
    <div className={cn('markdown-body text-silver-200 text-lg leading-relaxed', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: (p) => <h1 className="font-display text-4xl lg:text-5xl uppercase tracking-wide mt-12 mb-5 text-bone" {...p} />,
          h2: (p) => <h2 className="font-display text-3xl lg:text-4xl uppercase tracking-wide mt-12 mb-4 text-bone" {...p} />,
          h3: (p) => <h3 className="font-display text-2xl uppercase tracking-wide mt-10 mb-3 text-silver-100" {...p} />,
          h4: (p) => <h4 className="font-display text-xl uppercase tracking-wide mt-8 mb-2 text-silver-100" {...p} />,
          p:  (p) => <p className="leading-relaxed my-5 text-silver-300" {...p} />,
          a:  (p) => <a className="text-silver-100 underline decoration-silver-700 hover:decoration-silver-300 underline-offset-4" target="_blank" rel="noreferrer" {...p} />,
          strong: (p) => <strong className="text-bone font-medium" {...p} />,
          em: (p) => <em className="text-silver-200 italic" {...p} />,
          ul: (p) => <ul className="my-5 ml-6 list-disc space-y-2 marker:text-silver-500" {...p} />,
          ol: (p) => <ol className="my-5 ml-6 list-decimal space-y-2 marker:text-silver-500" {...p} />,
          li: (p) => <li className="leading-relaxed text-silver-300 pl-1" {...p} />,
          blockquote: (p) => <blockquote className="my-8 border-l-2 border-silver-500 pl-6 italic text-silver-400 text-xl" {...p} />,
          code: ({ children, ...rest }) => (
            <code className="bg-onyx border border-silver-800 text-silver-200 px-1.5 py-0.5 text-sm font-mono" {...rest}>{children}</code>
          ),
          pre: (p) => <pre className="my-6 bg-onyx border border-silver-800 p-4 overflow-x-auto text-sm text-silver-200" {...p} />,
          hr: () => <hr className="my-12 border-silver-800" />,
          img: (p) => <img className="my-8 w-full border border-silver-800/60" loading="lazy" {...p} />,
          table: (p) => <div className="my-8 overflow-x-auto"><table className="w-full text-sm border border-silver-800/60" {...p} /></div>,
          thead: (p) => <thead className="bg-onyx" {...p} />,
          th: (p) => <th className="text-left px-4 py-2 border-b border-silver-800 eyebrow !text-[0.6rem]" {...p} />,
          td: (p) => <td className="px-4 py-2 border-b border-silver-800/40 text-silver-300" {...p} />,
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  )
}
