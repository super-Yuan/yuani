import { frameworks, installCommand, managers, componentImport } from '../install.mjs'

const code = text => '`' + text + '`'
const targets = Object.keys(frameworks)

export function commandsTable(local = false, english = false) {
  const heads = targets.map(target => {
    const { version, pkg, archive } = frameworks[target]
    return version + ' · ' + (local ? code(archive) : '[' + pkg + '](https://www.npmjs.com/package/' + pkg + ')')
  })
  return [
    '| ' + (english ? 'Manager' : '包管理器') + ' | ' + heads.join(' | ') + ' |',
    '| --- | --- | --- |',
    ...managers.map(manager =>
      '| ' + manager + ' | ' + targets.map(target => code(installCommand(target, manager, { local }))).join(' | ') + ' |'
    ),
  ].join('\n')
}

export function withCommands(markdown) {
  for (const mode of ['registry', 'archive']) {
    const start = '<!-- yuani:' + mode + ' -->'
    const end = '<!-- /yuani:' + mode + ' -->'
    const from = markdown.indexOf(start)
    const to = markdown.indexOf(end)
    if (from < 0 || to <= from) throw Error('Missing ' + mode + ' commands in README.md')
    markdown = markdown.slice(0, from) + start + '\n' + commandsTable(mode === 'archive') + '\n' + markdown.slice(to)
  }
  return markdown
}

export function llmsGuide(base = '') {
  const docs = 'https://github.com/super-Yuan/yuani'
  const quickStart = base === '/' ? '/#docs/quick-start' : base ? new URL('#docs/quick-start', base).href : docs + '#安装'
  const lines = [
    '# yuani',
    '',
    '> MIT components for React 19 and Vue 3.5. Each framework package includes standard UI, AI UI, styles and motion.',
    '',
    '- [Quick start](' + quickStart + ')',
    '- [Source and usage](' + docs + ')',
    '- [Release archives and standalone CSS](' + docs + '/releases/latest)',
    '',
    '## Install one package in an existing app',
    '',
    commandsTable(false, true),
    '',
    'Use one manager and one framework. Keep the package name consistent in imports. Single-component imports include their styles. Use a bundler that supports CSS imports.',
  ]
  for (const target of targets) {
    const { pkg, version } = frameworks[target]
    lines.push('', '## ' + version, '', '```js', componentImport(target, 'Button'), componentImport(target, 'Sender'), '```', '',
      '- For grouped imports use ' + code(pkg + '/ui') + ' with ' + code(pkg + '/ui.css') + '.',
      '- Use ' + code(pkg + '/config') + ' for design settings and ' + code(pkg + '/locale') + ' for language packs.',
      '- Import parseDataset from ' + code(pkg + '/tabular') + ' to parse tabular data.',
      '- Use uiCatalog and parseUiPlan from ' + code(pkg + '/ai') + '. Render UiComposition from ' + code(pkg + '/compose') + ' with ' + code(pkg + '/compose.css') + ' and a registry of trusted components supplied by the host.')
  }
  lines.push('', '## Install a downloaded archive', '',
    'Place the matching release archive next to package.json. Use this instead of the registry command. Dependencies can still require a network connection.', '',
    commandsTable(true, true), '',
    'The React archive is named ' + code(frameworks.react.archive) + '. Its package name is ' + code(frameworks.react.pkg) + '.',
    'For plain HTML, download yuani-base.css and use ' + code('<link rel="stylesheet" href="./yuani-base.css">') + '. No framework is required.',
    '', '## Scope', '',
    'Business modules, the hosted studio, full examples and backend services are outside these packages. Do not infer business API availability from the studio catalog. Never put executable code, credentials or personal records into a UI plan.', '')
  return lines.join('\n')
}
