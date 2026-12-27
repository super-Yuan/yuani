import { useDomainText } from './domainLocale.ts'
import { dataText as translateDomain } from './dataText.ts'
import { useMemo, useState } from 'react'
import {
  ArrowDownWideNarrow,
  ArrowUpRight,
  ChartBar,
  ChartColumn,
  ChartLine,
  Download,
  ListFilter,
  RotateCcw,
  Sparkles,
  Table2,
  X,
} from 'lucide-react'
import { Alert } from './Alert.tsx'
import { BarChart, LineChart } from './CartesianCharts.tsx'
import { Button, Input, Select } from './Elements.tsx'
import { Empty } from './Empty.tsx'
import { Pagination } from './Pagination.tsx'
import { SearchInput } from './SearchInput.tsx'
import { Segmented } from './Segmented.tsx'
import { Statistic } from './Statistic.tsx'
import { Table } from './Table.tsx'
import {
  analyzeDataset,
  dataInstruction,
  datasetCsv,
  inferDataView,
  parseDataView,
  type Dataset,
  type DataViewConfig,
} from './tabular.ts'

export type DataExplorerProps = {
  data: Dataset
  view?: DataViewConfig
  onViewChange?: (next: DataViewConfig) => void
  /** Selection from the plot or the highest group. A cleared selection is null. */
  onGroupSelect?: (field: string, key: string | null) => void
}

const formats = [
  { value: 'bar', label: '柱状', icon: <ChartColumn size={15} /> },
  { value: 'horizontal', label: '横条', icon: <ChartBar size={15} /> },
  { value: 'line', label: '折线', icon: <ChartLine size={15} /> },
]
const aggregation = {
  sum: '合计',
  average: '平均值',
  min: '最小值',
  max: '最大值',
  count: '记录数',
}
const orders = { source: '原始顺序', desc: '从高到低', asc: '从低到高' }
const formatter = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 4 })
const display = (n: number) => (n !== 0 && Math.abs(n) < 0.0001 ? n.toExponential(2) : formatter.format(n))
const count = (n: number) => formatter.format(Math.round(n))
const shortName = (label: string) => Array.from(label).slice(0, 48).join('') + (label.length > 48 ? '…' : '')
const perChart = 12,
  perPage = 10

function download(columns: string[], rows: string[][]) {
  const url = URL.createObjectURL(new Blob([datasetCsv(columns, rows)], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.download = 'yuani-data.csv'
  link.href = url
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

function Mapping({
  data,
  view,
  change,
  reset,
}: {
  data: Dataset
  view: DataViewConfig
  change: (next: DataViewConfig) => void
  reset: () => void
}) {
  const { text: dataText, english } = useDomainText(translateDomain)
  const [prompt, type] = useState(''),
    [error, warn] = useState('')
  const options = Object.keys(aggregation) as Array<DataViewConfig['aggregate']>
  function run(text: string) {
    try {
      change(dataInstruction(data, view, text))
      warn('')
      type('')
    } catch (e) {
      warn(e instanceof Error ? e.message : '未识别指令，请重新输入。')
    }
  }
  const examples = [
    view.chart === 'horizontal' ? '换成柱状图' : '换成横条图',
    view.order === 'desc' ? '按原始顺序' : '从高到低排列',
    data.numericColumns.length
      ? view.aggregate !== 'average'
        ? '计算平均值'
        : '按记录数统计'
      : view.chart === 'line'
        ? '换成柱状图'
        : '换成折线图',
  ]
  return (
    <div className="yd-map">
      <form
        className="yd-prompt"
        onSubmit={(e) => {
          e.preventDefault()
          run(prompt)
        }}
      >
        <Sparkles size={17} aria-hidden />
        <Input
          placeholder={
            english
              ? 'Enter a field such as ' + view.dimension + ' or use a shortcut'
              : '按' + view.dimension + '分组，' + (view.metric ? '求平均值' : '统计记录数')
          }
          aria-label={dataText('本地分析指令')}
          maxLength={320}
          value={prompt}
          onChange={(e) => {
            type(e.currentTarget.value)
            warn('')
          }}
        />
        <Button type="submit" disabled={!prompt.trim()}>
          <ArrowUpRight size={15} aria-hidden />
          {dataText('应用')}
        </Button>
      </form>
      <div className="yd-commands">
        <span>{dataText('本地指令')}</span>
        {examples.map((ex) => (
          <button key={dataText(ex)} type="button" onClick={() => run(ex)}>
            {dataText(ex)}
          </button>
        ))}
        <button
          type="button"
          className="yd-reset"
          onClick={() => {
            reset()
            warn('')
            type('')
          }}
        >
          <RotateCcw size={13} aria-hidden />
          {dataText('重置视图')}
        </button>
      </div>
      {error && <Alert tone="warning">{dataText(error)}</Alert>}
      <div className="yd-mapping">
        <label>
          {dataText('分组字段')}
          <Select
            aria-label={dataText('分组字段')}
            value={view.dimension}
            onChange={(e) => change({ ...view, dimension: e.currentTarget.value })}
          >
            {data.columns.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </label>
        <label>
          {dataText('数值指标')}
          <Select
            aria-label={dataText('数值指标')}
            disabled={!data.numericColumns.length}
            value={view.aggregate === 'count' ? '' : (view.metric ?? '')}
            onChange={(e) => {
              const metric = e.currentTarget.value || null
              change({
                ...view,
                metric,
                aggregate: !metric ? 'count' : view.aggregate === 'count' ? 'sum' : view.aggregate,
              })
            }}
          >
            <option value="">{dataText('全部记录')}</option>
            {data.numericColumns.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </label>
        <label>
          {dataText('统计方式')}
          <Select
            aria-label={dataText('统计方式')}
            value={view.aggregate}
            disabled={!data.numericColumns.length}
            onChange={(e) => {
              const aggregate = e.currentTarget.value as DataViewConfig['aggregate']
              change({
                ...view,
                aggregate,
                metric: view.metric ?? inferDataView(data).metric ?? data.numericColumns[0] ?? null,
              })
            }}
          >
            {options.map((k) => (
              <option key={k} value={k}>
                {dataText(aggregation[k])}
              </option>
            ))}
          </Select>
        </label>
        <label>
          {dataText('分组顺序')}
          <Select
            leading={<ArrowDownWideNarrow size={15} aria-hidden />}
            aria-label={dataText('分组顺序')}
            value={view.order}
            onChange={(e) =>
              change({
                ...view,
                order: e.currentTarget.value as DataViewConfig['order'],
              })
            }
          >
            {Object.entries(orders).map(([k, v]) => (
              <option key={k} value={k}>
                {dataText(v)}
              </option>
            ))}
          </Select>
        </label>
      </div>
      {!data.numericColumns.length && (
        <span className="yd-secondary">
          {dataText('未发现纯数值列，已按记录数统计。带前导零的编号按文本保留。')}
        </span>
      )}
    </div>
  )
}

function Results({
  data,
  view,
  change,
  reset,
  onGroupSelect,
}: {
  data: Dataset
  view: DataViewConfig
  change: (next: DataViewConfig) => void
  reset: () => void
  onGroupSelect?: DataExplorerProps['onGroupSelect']
}) {
  const { text: dataText, english } = useDomainText(translateDomain)
  const [search, find] = useState('')
  const [group, setGroup] = useState<string | null>(null)
  const groupName = (label: string) => (label ? shortName(label) : dataText('（未填写）'))
  function select(key: string | null) {
    setGroup(key)
    if (key !== group) onGroupSelect?.(view.dimension, key)
  }
  const [page, go] = useState(1),
    [panel, show] = useState(1)
  const summary = useMemo(
    () => analyzeDataset(data, view, search),
    [data, search, view.dimension, view.metric, view.aggregate, view.order],
  )
  const { groups, total } = summary
  const active = group === null ? undefined : groups.find((g) => g.key === group)
  const details = useMemo(() => {
    if (!active) return summary.rows
    const dim = data.columns.indexOf(view.dimension)
    return summary.rows.filter((row) => row[dim].trim() === active.key)
  }, [summary, active, view.dimension, data])
  const chartPage = Math.min(panel, Math.ceil(groups.length / perChart) || 1)
  const current = Math.min(page, Math.ceil(details.length / perPage) || 1)
  const slice = groups.slice((chartPage - 1) * perChart, chartPage * perChart)
  const selected = slice.findIndex((g) => g === active)
  const start = (current - 1) * perPage
  const counting = view.aggregate === 'count'
  const description = (counting ? '' : view.metric + ' · ') + dataText(aggregation[view.aggregate])
  const chart = {
    'aria-label': english ? description + ' by ' + view.dimension : view.dimension + '分组的' + description,
    height: 252,
    labels: slice.map((g) => groupName(g.key)),
    series: [{ name: description, values: slice.map((g) => g.value) }],
    selected: selected < 0 ? null : selected,
    legend: false,
    onSelect: (index: number) => {
      const key = slice[index].key
      select(key === group ? null : key)
      go(1)
    },
    empty: dataText('当前分组没有有效数值'),
  }
  const stats = active ?? total
  const peak = useMemo(
    () =>
      groups.reduce(
        (best, g, i) => (g.value !== null && (best < 0 || g.value > groups[best].value!) ? i : best),
        -1,
      ),
    [groups],
  )
  const filtered = Boolean(active || search)
  function clearSelection() {
    select(null)
    go(1)
    show(1)
  }
  function clearFilters() {
    find('')
    clearSelection()
  }
  function update(next: DataViewConfig) {
    if (
      next.dimension !== view.dimension ||
      next.order !== view.order ||
      next.aggregate !== view.aggregate ||
      next.metric !== view.metric
    )
      clearSelection()
    change(next)
  }
  return (
    <>
      <Mapping
        data={data}
        view={view}
        change={update}
        reset={() => {
          clearFilters()
          reset()
        }}
      />
      <div className="yd-report">
        <div className="yd-row">
          <div className="yd-title">
            <ListFilter size={16} aria-hidden />
            <strong>{english ? 'By ' + view.dimension : view.dimension + '分组'}</strong>
            <span>
              {count(groups.length)} {dataText('组')}
            </span>
          </div>
          <SearchInput
            value={search}
            placeholder={dataText('搜索所有列')}
            maxLength={256}
            aria-label={dataText('搜索所有列')}
            onChange={(text) => {
              find(text)
              clearSelection()
            }}
            onSearch={clearSelection}
          />
          <Button variant="secondary" className="yd-clear" onClick={clearFilters} disabled={!filtered}>
            {dataText('清空筛选')}
          </Button>
        </div>
        <div className="yd-stats">
          <Statistic
            value={stats.value ?? NaN}
            title={description}
            duration={380}
            formatter={counting ? count : display}
          />
          {active ? (
            <Statistic
              value={total.rows ? (stats.rows / total.rows) * 100 : 0}
              title={dataText('行数占比')}
              precision={1}
              suffix="%"
              duration={380}
            />
          ) : counting ? (
            <Statistic value={groups.length} title={dataText('分组数')} duration={380} formatter={count} />
          ) : (
            <Statistic value={stats.valid} title={dataText('有效行数')} duration={380} formatter={count} />
          )}
          <div className="yd-peak">
            <span>{dataText('最高分组')}</span>
            {peak < 0 ? (
              <strong>—</strong>
            ) : (
              <button
                type="button"
                title={
                  dataText('定位到') + groupName(groups[peak].key) + ' · ' + display(groups[peak].value!)
                }
                onClick={() => {
                  select(groups[peak].key === group ? null : groups[peak].key)
                  show(1 + Math.floor(peak / perChart))
                  go(1)
                }}
              >
                <span>{groupName(groups[peak].key)}</span>
                <ArrowUpRight size={16} aria-hidden />
              </button>
            )}
          </div>
        </div>
        <div className="yd-row">
          <Segmented
            aria-label={dataText('图表类型')}
            options={formats.map((format) => ({
              ...format,
              label: dataText(format.label),
            }))}
            value={view.chart}
            onChange={(chart) => update({ ...view, chart: chart as DataViewConfig['chart'] })}
          />
          {active ? (
            <button
              className="yd-filter"
              type="button"
              onClick={() => {
                select(null)
                go(1)
              }}
              aria-label={dataText('取消筛选') + groupName(active.key)}
            >
              <span>{groupName(active.key)}</span>
              <X aria-hidden size={14} />
            </button>
          ) : (
            <span className="yd-secondary">{dataText('点选图表查看分组明细')}</span>
          )}
        </div>
        {total.rows === 0 ? (
          <Empty
            title={dataText('没有匹配记录')}
            variant="search"
            description={dataText('换个关键词，或清空筛选查看全部数据。')}
            action={
              <Button variant="secondary" onClick={clearFilters}>
                {dataText('查看全部')}
              </Button>
            }
          />
        ) : view.chart === 'line' ? (
          <LineChart {...chart} smooth={false} />
        ) : (
          <BarChart
            {...chart}
            showValues
            maxBarWidth={48}
            gap={0.35}
            horizontal={view.chart === 'horizontal'}
          />
        )}
        {(groups.length > perChart || (!counting && stats.rows > stats.valid)) && (
          <div className="yd-row yd-note">
            {!counting && stats.rows > stats.valid && (
              <span>
                {dataText('按')} {count(stats.valid)} {dataText('条有效数值统计，忽略')}{' '}
                {count(stats.rows - stats.valid)} {dataText('条空值。')}
              </span>
            )}
            {groups.length > perChart && (
              <>
                <span>
                  {english ? 'Groups' : '第'} {(chartPage - 1) * perChart + 1}–
                  {(chartPage - 1) * perChart + slice.length}
                  {!english && ' 组'}
                </span>
                <Pagination
                  compact
                  aria-label={dataText('图表分组翻页')}
                  total={groups.length}
                  pageSize={perChart}
                  page={chartPage}
                  onChange={(p) => {
                    select(null)
                    go(1)
                    show(p)
                  }}
                />
              </>
            )}
          </div>
        )}
      </div>
      <div className="yd-details">
        <div className="yd-row">
          <div className="yd-title">
            <Table2 size={17} aria-hidden />
            <strong>{dataText('数据明细')}</strong>
            <span role="status">
              {count(details.length)} {dataText('条')}
            </span>
          </div>
          <Button
            variant="secondary"
            disabled={!details.length}
            onClick={() => download(data.columns, details)}
          >
            <Download size={15} aria-hidden />
            {dataText('下载 CSV')}
          </Button>
        </div>
        <Table<{ cells: string[]; index: number }>
          aria-label={dataText('筛选后的数据明细')}
          tabIndex={0}
          rows={details.slice(start, start + perPage).map((cells, i) => ({ cells, index: start + i }))}
          rowKey={(item) => item.index}
          columns={data.columns.map((name, i) => ({
            key: name,
            title: <span className="yd-label">{name}</span>,
            align: data.numericColumns.includes(name) ? 'right' : 'left',
            render: ({ cells }) =>
              cells[i].trim() ? (
                <span className="yd-cell">{cells[i]}</span>
              ) : (
                <span className="yd-blank">—</span>
              ),
          }))}
          empty={dataText('没有符合条件的记录')}
        />
        <div className="yd-row yd-note">
          <span>
            {details.length ? count(start + 1) + '–' + count(Math.min(start + perPage, details.length)) : '0'}{' '}
            / {count(details.length)} {dataText('条')}
          </span>
          {details.length > perPage && (
            <Pagination
              total={details.length}
              pageSize={perPage}
              page={current}
              aria-label={dataText('明细翻页')}
              onChange={go}
            />
          )}
        </div>
      </div>
    </>
  )
}

export function DataExplorer({ data, view, onViewChange, onGroupSelect }: DataExplorerProps) {
  const { text: dataText } = useDomainText(translateDomain)
  const initial = useMemo(() => inferDataView(data), [data])
  const [local, save] = useState(initial)
  if (!data.rows.length || !data.columns.length)
    return <Empty title={dataText('暂无数据')} description={dataText('请导入带表头的表格或 JSON 行数组。')} />
  let current: DataViewConfig
  try {
    current = parseDataView(data, view ?? local)
  } catch (e) {
    if (view)
      return (
        <Alert tone="danger" title={dataText('视图配置不可用')}>
          {dataText(e instanceof Error ? e.message : '请检查视图配置。')}
        </Alert>
      )
    current = initial
  }
  function change(next: DataViewConfig) {
    if (view === undefined) save(next)
    onViewChange?.(next)
  }
  return (
    <div className="yuani-data-explorer">
      <Results
        data={data}
        view={current}
        change={change}
        reset={() => change(initial)}
        onGroupSelect={onGroupSelect}
      />
    </div>
  )
}
