import { createElement, Fragment, memo, type ReactNode } from 'react'
import { lexer, Marked, type MarkedToken, type Token } from 'marked'
import { Check, Image as Picture } from 'lucide-react'

// Tokenize delimited math before Markdown consumes backslash escapes and underscores.
// Limit each expression and leave unclosed delimiters as ordinary text while streaming.
const equationLexer = new Marked({
  gfm: true,
  extensions: [
    {
      name: 'equation',
      level: 'inline',
      start: (source) => source.indexOf('$'),
      tokenizer(source) {
        const match = source.match(/^(?:\$\$[^$]{1,1024}\$\$|\$[^\s$\n][^$\n]{0,1023}\$(?!\$))/)
        if (match) return { type: 'equation', raw: match[0] }
      },
    },
  ],
})

// Consume the token stream directly. Never inject generated HTML or fetch an
// embedded image just because someone opened a local document.
type MarkdownProps = {
  text: string
  renderCode?: (source: string, lang: string) => ReactNode
  renderFormula?: (source: string) => ReactNode
}
function render(tokens: Token[], options: MarkdownProps, depth = 0): ReactNode {
  if (depth > 32) return tokens.map((t) => t.raw).join('')
  const children = (items: Token[]) => render(items, options, depth + 1)
  function element(t: MarkedToken): ReactNode {
    switch (t.type) {
      case 'def':
      case 'space':
        return null
      case 'hr':
        return <hr />
      case 'br':
        return <br />
      case 'checkbox':
        return (
          <span
            className="ym-check"
            role="img"
            aria-label={t.checked ? '已完成' : '待完成'}
            data-done={t.checked}
          >
            {t.checked && <Check size={12} aria-hidden />}
          </span>
        )
      case 'heading':
        return createElement('h' + t.depth, null, children(t.tokens))
      case 'paragraph':
        return <p>{children(t.tokens)}</p>
      case 'blockquote':
        return <blockquote>{children(t.tokens)}</blockquote>
      case 'code':
        if (options.renderCode) return options.renderCode(t.text, t.lang ?? '')
        return (
          <pre>
            <code>{t.text}</code>
          </pre>
        )
      case 'codespan':
        return <code>{t.text}</code>
      case 'strong':
        return <strong>{children(t.tokens)}</strong>
      case 'em':
        return <em>{children(t.tokens)}</em>
      case 'del':
        return <del>{children(t.tokens)}</del>
      case 'list':
        return t.ordered ? <ol start={Number(t.start)}>{children(t.items)}</ol> : <ul>{children(t.items)}</ul>
      case 'list_item':
        return <li data-task={t.task}>{children(t.tokens)}</li>
      case 'link':
        return /^https?:\/\//i.test(t.href) ? (
          <a href={t.href} rel="noreferrer noopener" target="_blank">
            {children(t.tokens)}
          </a>
        ) : (
          children(t.tokens)
        )
      case 'image':
        return (
          <span className="ym-alt">
            <Picture size={14} aria-hidden /> {t.text || '图片'}
          </span>
        )
      case 'table':
        return (
          <div className="ym-table">
            <table>
              <thead>
                <tr>
                  {t.header.map((cell, i) => (
                    <th key={i} scope="col" style={{ textAlign: t.align[i] || 'left' }}>
                      {children(cell.tokens)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.rows.map((row, k) => (
                  <tr key={k}>
                    {row.map((cell, i) => (
                      <td key={i} style={{ textAlign: t.align[i] || 'left' }}>
                        {children(cell.tokens)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      case 'text':
        return t.tokens ? children(t.tokens) : t.text
      default:
        return t.text
    }
  }
  return tokens.map((t, i) => (
    <Fragment key={i}>
      {t.type === 'equation' && options.renderFormula
        ? options.renderFormula(t.raw)
        : element(t as MarkedToken)}
    </Fragment>
  ))
}

export const MarkdownView = memo(function MarkdownView(options: MarkdownProps) {
  const { text } = options
  if (!text.trim()) return <span className="ym-quiet">暂无内容</span>
  if (text.length <= 64000) {
    try {
      return (
        <div className="yuani-prose">
          {render(options.renderFormula ? equationLexer.lexer(text) : lexer(text, { gfm: true }), options)}
        </div>
      )
    } catch {
      /* Keep the document readable even for deeply nested input. */
    }
  }
  return (
    <>
      <span className="ym-quiet">内容过长或嵌套过深，已切换为纯文本</span>
      <pre className="ym-raw">{text}</pre>
    </>
  )
})
