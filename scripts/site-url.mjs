// Both README and the local welcome page use this optional entry.
export function siteUrl(value) {
  const site = value.trim()
  if (!site) return ''
  const base = new URL(site)
  if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash ||
      /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(base.hostname) || /[()<>]/.test(site))
    throw Error('请填写官网的 HTTPS 根地址，不带账号、查询参数或锚点。')
  if (!base.pathname.endsWith('/')) base.pathname += '/'
  return base.href
}
