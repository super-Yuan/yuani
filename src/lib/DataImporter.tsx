import { useState, useMemo, useLayoutEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, FileSpreadsheet, ClipboardPaste } from 'lucide-react'
import { Button, Badge, Input, Checkbox } from './Elements.tsx'
import { Upload } from './Upload.tsx'
import { Steps } from './Steps.tsx'
import { Form } from './Form.tsx'
import { Progress } from './Progress.tsx'
import { Select } from './Select.tsx'
import { FieldMapper, type MappingTarget, type FieldMapping } from './FieldMapper.tsx'
import { DataQuality, type QualityRule } from './DataQuality.tsx'
import { inspectQuality } from './qualityModel.ts'
import { TransferPreview } from './TransferPreview.tsx'
import { mergeRows, readTransferFile, textSheet, type TransferSheet } from './transferModel.ts'
import { datasetLimits, type Dataset } from './tabular.ts'

export type DataImporterProps = {
  data?: Dataset
  targets?: readonly MappingTarget[]
  rules?: readonly QualityRule[]
  defaultText?: string
  busy?: boolean
  disabled?: boolean
  allowReplace?: boolean
  validate?: (next: Dataset, incoming: Dataset) => string | void
  onImport?: (next: Dataset, incoming: Dataset) => string | void | Promise<string | void>
  'aria-label'?: string
}
const errorText = (error: unknown) =>
  error instanceof Error ? error.message : '无法读取数据，请检查文件或粘贴格式。'
const stages = ['选择', '匹配', '检查', '确认']

export function DataImporter({
  data,
  targets,
  rules,
  defaultText = '',
  busy,
  disabled,
  allowReplace,
  validate,
  onImport,
  'aria-label': label = '导入数据',
}: DataImporterProps) {
  const [tab, setTab] = useState(defaultText ? 'paste' : 'file')
  const [text, setText] = useState(defaultText)
  const [step, setStep] = useState(0)
  const [sheets, setSheets] = useState<TransferSheet[]>([])
  const [sheetIndex, setSheetIndex] = useState(0)
  const [source, setSource] = useState<Dataset>()
  const [mapping, setMapping] = useState<FieldMapping[]>()
  const [batch, setBatch] = useState<Dataset>()
  const [replace, setReplace] = useState(false)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState('')
  const generation = useRef(0)
  const confirmed = useRef<Dataset | undefined>(undefined)
  useLayoutEffect(
    () => () => {
      generation.current++
    },
    [],
  )
  const locked = !!(disabled || busy || working)
  const schema = useMemo(
    () => targets ?? data?.columns.map((name) => ({ name })),
    [targets, data?.columns],
  )
  const errors = useMemo(
    () =>
      batch && rules?.length ? inspectQuality(batch, rules).filter((i) => i.severity === 'error') : [],
    [batch, rules],
  )
  const replacing = !!(allowReplace && replace)
  function choose(items: TransferSheet[], index: number) {
    setError('')
    setSource(undefined)
    setMapping(undefined)
    setBatch(undefined)
    setSheetIndex(index)
    setSheets(items)
    if (!items[index]) return
    try {
      setSource(items[index].read())
    } catch (e) {
      setError(errorText(e))
    }
  }
  async function open(file?: File) {
    if (locked) return
    setError('')
    setResult('')
    choose([], 0)
    const seq = ++generation.current
    setWorking(true)
    try {
      const items = file ? await readTransferFile(file) : [textSheet(text)]
      if (seq === generation.current) choose(items, 0)
    } catch (e) {
      if (seq === generation.current) setError(errorText(e))
    } finally {
      if (seq === generation.current) setWorking(false)
    }
  }
  function back() {
    setError('')
    setStep(Math.max(0, step - 1))
  }
  function check(next: Dataset) {
    if (!next.rows.length) throw Error('请至少保留一行。')
    if (rules?.some((rule) => !next.columns.includes(rule.column)))
      throw Error('质检规则中的字段不存在，请重新匹配。')
    const merged = mergeRows(replacing ? undefined : data, next)
    const issue = validate?.(merged, next)
    if (issue) throw Error(issue)
    return merged
  }
  function review() {
    if (!batch || locked || errors.length) return
    try {
      check(batch)
      confirmed.current = data
      setError('')
      setStep(3)
    } catch (e) {
      setError(errorText(e))
    }
  }
  async function commit() {
    if (!batch || locked || !onImport || step !== 3 || errors.length) return
    const seq = ++generation.current
    setWorking(true)
    setError('')
    try {
      const before = confirmed.current
      if (
        data !== before &&
        (!data ||
          !before ||
          data.rows.length !== before.rows.length ||
          data.columns.length !== before.columns.length ||
          data.columns.some((name, i) => name !== before.columns[i]) ||
          data.rows.some(
            (row, i) => row !== before.rows[i] && row.some((value, j) => value !== before.rows[i][j]),
          ))
      ) {
        setStep(2)
        throw Error('原表已更新，请重新核对导入。')
      }
      const merged = check(batch)
      const message = await onImport(merged, batch)
      if (seq !== generation.current) return
      if (message) throw Error(message)
      setResult('已导入 ' + batch.rows.length + ' 行，当前共 ' + merged.rows.length + ' 行')
      setStep(0)
      setText('')
      setReplace(false)
      choose([], 0)
    } catch (e) {
      if (seq === generation.current) setError(errorText(e))
    } finally {
      if (seq === generation.current) setWorking(false)
    }
  }
  function mapped(next: Dataset, links: FieldMapping[]) {
    if (locked) return
    setMapping(links)
    setBatch(next)
    setError('')
    setStep(2)
  }
  return (
    <section className="yuani-transfer" aria-label={label} aria-busy={busy || working}>
      <Steps
        current={step}
        items={stages.map((title) => ({ title }))}
        status={error ? 'error' : 'process'}
      />
      {result && (
        <div role="status" className="yuani-transfer-result">
          <CheckCircle2 size={17} aria-hidden />
          {result}
        </div>
      )}
      <fieldset className="yuani-transfer-panel" key={step} disabled={locked}>
        {step === 0 && (
          <>
            <div className="yuani-transfer-row">
              <Button
                variant={tab === 'file' ? 'primary' : 'secondary'}
                aria-pressed={tab === 'file'}
                onClick={() => {
                  choose([], 0)
                  setTab('file')
                }}
              >
                <FileSpreadsheet size={16} aria-hidden />
                选择文件
              </Button>
              <Button
                variant={tab === 'paste' ? 'primary' : 'secondary'}
                aria-pressed={tab === 'paste'}
                onClick={() => {
                  choose([], 0)
                  setTab('paste')
                }}
              >
                <ClipboardPaste size={16} aria-hidden />
                粘贴数据
              </Button>
            </div>
            {tab === 'file' ? (
              <Upload
                pastable
                showList={false}
                maxSize={datasetLimits.bytes}
                accept=".csv,.tsv,.json,.xlsx"
                label="选择或拖放表格"
                hint="CSV、TSV、JSON、XLSX · 最多 5 MiB · 本地解析"
                disabled={locked}
                onChange={(files) => void open(files[0])}
                onError={(messages) => {
                  choose([], 0)
                  setError(messages.join('。'))
                }}
              />
            ) : (
              <>
                <Input
                  mode="textarea"
                  aria-label="粘贴表格内容"
                  value={text}
                  rows={5}
                  onChange={(value) => {
                    setText(value)
                    choose([], 0)
                    setResult('')
                  }}
                  placeholder="粘贴含表头的 CSV、TSV 或 JSON 行数组"
                />
                {!source && (
                  <div className="yuani-transfer-row">
                    <Button disabled={!text.trim()} onClick={() => void open()}>
                      解析数据
                    </Button>
                    <Button variant="secondary" onClick={() => setText('')}>
                      清空
                    </Button>
                  </div>
                )}
              </>
            )}
            {sheets.length > 1 && (
              <label className="yuani-transfer-field">
                工作表
                <Select
                  aria-label="工作表"
                  value={String(sheetIndex)}
                  onChange={(e) => choose(sheets, Number(e.currentTarget.value))}
                >
                  {sheets.map((sheet, i) => (
                    <option key={i} value={String(i)}>
                      {sheet.name}
                    </option>
                  ))}
                </Select>
              </label>
            )}
            {source && (
              <>
                <div className="yuani-transfer-row">
                  <Badge tone="primary">{sheets[sheetIndex]?.name}</Badge>
                </div>
                <TransferPreview data={source} />
                <Button onClick={() => setStep(1)}>
                  匹配字段
                  <ArrowRight size={16} aria-hidden />
                </Button>
              </>
            )}
          </>
        )}
        {step === 1 && source && (
          <>
            <FieldMapper
              data={source}
              targets={schema}
              defaultMapping={mapping}
              onApply={mapped}
              onMappingChange={setMapping}
              readOnly={locked}
            />
            <Button variant="secondary" onClick={back}>
              <ArrowLeft size={16} aria-hidden />
              重新选择
            </Button>
          </>
        )}
        {step === 2 && batch && (
          <>
            <DataQuality
              data={batch}
              rules={rules}
              preserveRows={false}
              onChange={(next) => {
                setBatch(next)
                setError('')
              }}
              readOnly={locked}
            />
            {errors.length > 0 && (
              <div className="yuani-transfer-error" role="alert">
                请修正 {errors.length} 处错误后继续。
              </div>
            )}
            {allowReplace && data && (
              <label className="yuani-transfer-inline">
                <Checkbox
                  checked={replace}
                  onChange={(e) => {
                    setReplace(e.currentTarget.checked)
                    setError('')
                  }}
                />
                替换原表（默认追加）
              </label>
            )}
            <div className="yuani-transfer-row">
              <Button variant="secondary" onClick={back}>
                返回匹配
              </Button>
              <Button disabled={!!errors.length} onClick={review}>
                核对导入
                <ArrowRight size={16} aria-hidden />
              </Button>
            </div>
          </>
        )}
        {step === 3 && batch && (
          <Form hideActions onFinish={() => void commit()}>
            <div className="yuani-transfer-summary">
              <strong>{replacing ? '将替换原表' : data ? '追加到现有表' : '新建数据表'}</strong>
              <span>
                {data?.rows.length ?? 0} 行 →{' '}
                {(replacing ? 0 : (data?.rows.length ?? 0)) + batch.rows.length} 行
              </span>
            </div>
            <TransferPreview data={batch} />
            <div className="yuani-transfer-row">
              <Button variant="secondary" onClick={back}>
                返回检查
              </Button>
              <Button type="submit" disabled={!onImport || !!errors.length} loading={working}>
                {replacing ? '确认替换' : '确认导入'}
              </Button>
            </div>
            {!onImport && <small>当前仅预览，未连接数据写入。</small>}
          </Form>
        )}
      </fieldset>
      {(working || busy) && <Progress aria-label="处理数据" />}
      {error && (
        <div className="yuani-transfer-error" role="alert">
          {error}
        </div>
      )}
    </section>
  )
}
