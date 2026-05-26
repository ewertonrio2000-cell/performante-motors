import { useEffect } from 'react'

type SeoOptions = {
  title: string
  description?: string
  image?: string | null
  type?: 'website' | 'product' | 'article'
  jsonLd?: object
}

function setMeta(name: string, content: string, attr: 'name' | 'property' = 'name') {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function useSeo({ title, description, image, type = 'website', jsonLd }: SeoOptions) {
  useEffect(() => {
    document.title = title
    if (description) {
      setMeta('description', description)
      setMeta('og:description', description, 'property')
    }
    setMeta('og:title', title, 'property')
    setMeta('og:type', type, 'property')
    if (image) {
      setMeta('og:image', image, 'property')
      setMeta('twitter:image', image)
    }
    setMeta('twitter:card', 'summary_large_image')
    setMeta('twitter:title', title)
    if (description) setMeta('twitter:description', description)

    let script: HTMLScriptElement | null = null
    if (jsonLd) {
      script = document.createElement('script')
      script.type = 'application/ld+json'
      script.textContent = JSON.stringify(jsonLd)
      script.dataset.seo = 'true'
      // Remove any previous SEO script
      document.head.querySelectorAll('script[data-seo="true"]').forEach((s) => s.remove())
      document.head.appendChild(script)
    }

    return () => {
      if (script) script.remove()
    }
  }, [title, description, image, type, jsonLd])
}
