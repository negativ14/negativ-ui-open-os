/** True for links that leave the site: full URLs, protocol-relative URLs and mailto. */
export function isExternal(href: string) {
  return /^(https?:)?\/\//.test(href) || href.startsWith("mailto:");
}

/**
 * Every link that leaves Negativ UI opens in a new tab, and sends no referrer
 * and no access back to this page. Spread onto any <a> or <Link>:
 * `<a href={url} {...externalLinkProps(url)}>`. Internal links get nothing.
 */
export function externalLinkProps(href: string) {
  return isExternal(href) ? ({ target: "_blank", rel: "noopener noreferrer" } as const) : {};
}
