import { useMemo, useState } from 'react'
import {
  ArrowRight,
  ArrowRightLeft,
  BookmarkPlus,
  Check,
  ChevronDown,
  CircleAlert,
  Table2,
  WandSparkles,
} from 'lucide-react'
import { Button, Input, Select } from './Elements.tsx'
import { Dialog } from './Overlay.tsx'
import type { Dataset } from './tabular.ts'
import { QualityPager } from './QualityPager.tsx'
import {
  autoMapping,
  convertField,
  mapDataset,
  mappingLabels,
  mappingTargets,
  type FieldMapping,
  type MappingTarget,
  type MappingPreset,
  type MappingType,
} from './qualityModel.ts'

export type { FieldMapping, MappingTarget, MappingType, MappingPreset } from './qualityModel.ts'
export type FieldMapperProps = {
  data: Dataset
  targets?: readonly MappingTarget[]
  mapping?: readonly FieldMapping[]
  defaultMapping?: readonly FieldMapping[]
  unmapped?: 'empty' | 'preserve'
  presets?: readonly MappingPreset[]
  onSavePreset?: (preset: MappingPreset) => string | void
  onMappingChange?: (mapping: FieldMapping[]) => void
  onApply?: (dataset: Dataset, mapping: FieldMapping[]) => string | void
  readOnly?: boolean
  className?: string
  'aria-label'?: string
}
const typeOptions = Object.entries(mappingLabels).map(([value, label]) => ({ value, label }))
const rowsPerPage = 5
function snapshot(plan: readonly FieldMapping[]) {
  return plan.map((item) => ({ ...item }))
}
export function FieldMapper({
  data,
  targets,
  mapping,
  defaultMapping,
  unmapped = 'empty',
  presets = [],
  onSavePreset,
  onMappingChange,
  onApply,
  readOnly,
  className,
  'aria-label': label = '字段映射',
}: FieldMapperProps) {
  const fields = useMemo(() => targets ?? mappingTargets(data), [data, targets])
  const scope = JSON.stringify([data.columns, data.numericColumns, fields])
  const automatic = useMemo(() => autoMapping(data, fields), [data, fields])
  const [local, setLocal] = useState({ scope, plan: defaultMapping ?? automatic })
  const [saved, setSaved] = useState<MappingPreset[]>([])
  const [name, setName] = useState('')
  const [saveOpen, setSaveOpen] = useState(false)
  const [presetError, setPresetError] = useState('')
  const [notice, setNotice] = useState('')
  const [failure, setFailure] = useState('')
  const [preview, setPreview] = useState(true)
  const [position, setPosition] = useState(0)
  const source = mapping ?? (scope === local.scope ? local.plan : automatic)
  const plan = useMemo(
    () =>
      fields.map(
        (field) =>
          source.find((m) => m.target === field.name) ?? {
            source: '',
            target: field.name,
            type: field.type ?? 'text',
          },
      ),
    [fields, source],
  )
  const result = useMemo(() => mapDataset(data, fields, source, unmapped), [data, fields, source, unmapped])
  const sourceOptions = data.columns.map((value) => ({ value, label: value }))
  const choices = [...presets, ...saved.filter((s) => !presets.some((p) => p.name === s.name))]
  const mapped = plan.filter((item) => data.columns.includes(item.source)).length
  const pageCount = Math.ceil(result.dataset.rows.length / rowsPerPage)
  const page = Math.max(0, Math.min(position, pageCount - 1))
  const offset = page * rowsPerPage
  const canApply = !readOnly && result.errors.length === 0 && mapped > 0
  function update(next: FieldMapping[], note = '') {
    if (mapping === undefined) setLocal({ scope, plan: next })
    setNotice(note)
    setFailure('')
    setPosition(0)
    onMappingChange?.(snapshot(next))
  }
  function edit(i: number, patch: Partial<FieldMapping>) {
    update(plan.map((m, j) => (j === i ? { ...m, ...patch } : m)))
  }
  function loadPreset(selected: string) {
    const preset = choices.find((item) => item.name === selected)
    if (!preset) return
    const next = fields.map(
      (field) =>
        preset.mapping.find((m) => m.target === field.name) ?? {
          source: '',
          target: field.name,
          type: field.type ?? 'text',
        },
    )
    update(snapshot(next), '已载入「' + preset.name + '」')
  }
  function save() {
    const title = name.trim()
    if (!title) return
    if (choices.some((p) => p.name.trim().toLocaleLowerCase() === title.toLocaleLowerCase())) {
      setPresetError('预设名称已存在，请换一个名称。')
      return
    }
    const preset = { name: title, mapping: snapshot(plan) }
    const reason = onSavePreset?.(preset)
    if (reason) {
      setPresetError(reason)
      return
    }
    setSaved([...saved, preset])
    setNotice('已保存「' + title + '」')
    setSaveOpen(false)
  }
  function apply() {
    if (!canApply || !onApply) return
    const reason = onApply(result.dataset, snapshot(plan))
    setFailure(reason || '')
    setNotice(reason ? '' : '已应用 ' + mapped + ' 列映射')
  }
  return (
    <section
      className={['yuani-dq', 'yuani-field-mapper', className].filter(Boolean).join(' ')}
      aria-label={label}
    >
      <header className="yuani-dq-head">
        <span className="yuani-dq-symbol">
          <ArrowRightLeft size={19} aria-hidden />
        </span>
        <div>
          <strong>{label}</strong>
          <small>
            {data.columns.length} 个源列 · 已关联 {mapped} / {fields.length}
            {!!result.preserved.length && ' · ' + result.preserved.length + ' 列保留原值'}
          </small>
        </div>
        {!readOnly && (
          <div className="yuani-map-actions">
            <Button
              variant="secondary"
              icon={<WandSparkles size={15} />}
              onClick={() => update(snapshot(automatic), '已重新识别字段')}
            >
              自动匹配
            </Button>
            <Button
              variant="secondary"
              icon={<BookmarkPlus size={15} />}
              disabled={!canApply}
              onClick={() => {
                setName('')
                setPresetError('')
                setSaveOpen(true)
              }}
            >
              保存预设
            </Button>
          </div>
        )}
      </header>
      {!readOnly && !!choices.length && (
        <div className="yuani-dq-tools">
          <Select
            mode="search"
            aria-label="载入映射预设"
            placeholder="载入映射预设"
            value=""
            clearable={false}
            options={choices.map((p) => p.name)}
            onChange={loadPreset}
          />
        </div>
      )}
      {fields.length ? (
        <div className="yuani-map-grid">
          <div className="yuani-map-item yuani-map-labels" aria-hidden>
            <span>源列</span>
            <span />
            <span>目标列</span>
            <span>转换类型</span>
          </div>
          {plan.map((item, i) => {
            const field = fields[i]
            const error = result.issues.find((e) => e.target === item.target)
            const sample = data.rows[0]?.[data.columns.indexOf(item.source)]
            return (
              <div className="yuani-map-entry" key={item.target + i} data-error={!!error || undefined}>
                <div className="yuani-map-item">
                  <div className="yuani-map-source">
                    <Select
                      mode="search"
                      aria-label={item.target + ' 的源列'}
                      options={sourceOptions}
                      value={item.source}
                      placeholder={result.preserved.includes(field.name) ? '保留原值' : '选择源列'}
                      onChange={(value) => edit(i, { source: value })}
                      disabled={readOnly}
                      aria-invalid={!!error}
                    />
                    {sample && <small title={sample}>{sample}</small>}
                  </div>
                  <span
                    key={item.source}
                    className="yuani-map-wire"
                    data-linked={!!item.source || undefined}
                    aria-hidden
                  >
                    <ArrowRight size={16} />
                  </span>
                  <div className="yuani-map-target">
                    <strong>
                      {field.name}
                      {field.required && <em aria-label="必填"> *</em>}
                    </strong>
                    <small title={result.dataset.rows[0]?.[i]}>{result.dataset.rows[0]?.[i] || '—'}</small>
                  </div>
                  <Select
                    mode="search"
                    aria-label={item.target + ' 的转换类型'}
                    options={typeOptions}
                    clearable={false}
                    value={item.type}
                    onChange={(value) => edit(i, { type: value as MappingType })}
                    disabled={readOnly || !item.source}
                  />
                </div>
                {error && (
                  <div className="yuani-dq-inline-error">
                    <CircleAlert size={14} aria-hidden />
                    {error.message}
                    {error.rowIndex !== undefined && (
                      <button
                        type="button"
                        onClick={() => {
                          setPreview(true)
                          setPosition(Math.floor(error.rowIndex! / rowsPerPage))
                        }}
                      >
                        查看原值
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <p className="yuani-dq-empty">尚未配置目标字段</p>
      )}
      {result.issues
        .filter((e) => !fields.some((field) => field.name === e.target))
        .map((issue, i) => (
          <div key={i} className="yuani-dq-inline-error">
            {issue.message}
          </div>
        ))}
      <div className="yuani-dq-summary">
        <button
          type="button"
          className="yuani-dq-toggle"
          aria-expanded={preview}
          onClick={() => setPreview(!preview)}
        >
          <Table2 size={16} aria-hidden />
          输出预览 · {result.dataset.rows.length} 行<ChevronDown size={15} aria-hidden />
        </button>
        {preview && <QualityPager page={page} pages={pageCount} onPage={setPosition} label="预览翻页" />}
      </div>
      {preview && (
        <div className="yuani-dq-scroll" key={page} tabIndex={0} role="region" aria-label="映射后的表格">
          <table>
            <thead>
              <tr>
                <th scope="col">行</th>
                {result.dataset.columns.map((column, i) => (
                  <th scope="col" key={i}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.dataset.rows.slice(offset, offset + rowsPerPage).map((row, index) => (
                <tr key={index}>
                  <th scope="row">{offset + index + 1}</th>
                  {row.map((cell, i) => (
                    <td
                      key={i}
                      data-invalid={
                        (!!plan[i].source && convertField(cell, plan[i].type) === null) || undefined
                      }
                    >
                      {cell || '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <footer className="yuani-dq-foot">
        <span role="status" data-error={!!failure || !!result.errors.length || undefined}>
          {failure ||
            (result.errors.length ? result.errors.length + ' 项映射待核对' : notice || '映射校验通过')}
        </span>
        {!readOnly && onApply && (
          <Button disabled={!canApply} icon={<Check size={16} />} onClick={apply}>
            应用映射
          </Button>
        )}
      </footer>
      <Dialog
        title="保存映射预设"
        open={saveOpen && !readOnly}
        onOpenChange={setSaveOpen}
        description="仅保存列名和转换规则，不保存原始数据。"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSaveOpen(false)}>
              取消
            </Button>
            <Button disabled={!name.trim()} onClick={save}>
              保存
            </Button>
          </>
        }
      >
        <Input
          aria-label="预设名称"
          placeholder="预设名称"
          value={name}
          maxLength={50}
          onChange={(e) => {
            setName(e.target.value)
            setPresetError('')
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault()
              save()
            }
          }}
        />
        {presetError && (
          <p role="alert" className="yuani-dq-inline-error">
            {presetError}
          </p>
        )}
      </Dialog>
    </section>
  )
}
