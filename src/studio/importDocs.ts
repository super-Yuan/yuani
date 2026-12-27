// Only for the trusted catalog's named imports. Types and utility functions stay
// on the public barrel, while component facades carry their own style dependencies.
export function componentImports(names: string, pkg: 'yuani' | 'yuani-vue') {
  const lines: string[] = []
  const shared: string[] = []
  for (const item of names.split(',')) {
    const specifier = item.trim()
    if (!specifier) continue
    const name = specifier.split(/\s+as\s+/)[0]
    if (/^[A-Z]\w*$/.test(name)) lines.push(`import { ${specifier} } from '${pkg}/ui/${name}'`)
    else shared.push(specifier)
  }
  if (shared.length) lines.push(`import { ${shared.join(', ')} } from '${pkg}/ui'`)
  return lines.join('\n')
}

export function componentSource(raw: string) {
  return raw.replace(
    /^import\s*\{([^}]+)\}\s*from ['"](?:\.\.\/){1,2}lib\/Primitives\.tsx['"];?/gm,
    (_, names) => componentImports(names, 'yuani'),
  )
}
