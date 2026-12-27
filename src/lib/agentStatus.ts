// Match the whole imported value. Unrecognised business states must remain read-only.
export function agentState(status: string) {
  const value = status.trim()
  if (value === '已接管') return 'human'
  if (/^(待处理|待执行|未开始|pending|waiting)$/i.test(value)) return 'waiting'
  if (/^(进行中|处理中|执行中|运行中|running|in[ _-]?progress)$/i.test(value)) return 'running'
  if (/^(已暂停|暂停|挂起|阻塞|paused|blocked)$/i.test(value)) return 'paused'
  if (/^(失败|已失败|执行失败|错误|异常|failed|error)$/i.test(value)) return 'issue'
  if (/^(已完成|完成|已结束|成功|已通过|done|completed|success)$/i.test(value)) return 'done'
  return 'unknown'
}

type AgentState = ReturnType<typeof agentState>

export function planTargets(state: AgentState): readonly string[] {
  if (state === 'human' || state === 'unknown') return []
  if (state === 'done') return ['待处理']
  if (state === 'running') return ['已完成', '已暂停']
  return ['进行中', '已完成']
}

export function handoffTarget(state: AgentState) {
  if (state === 'human') return '进行中'
  if (state === 'waiting' || state === 'running') return '已接管'
  return undefined
}
