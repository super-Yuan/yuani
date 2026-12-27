export const evaluation = {
  EvalSet: {
    label: '评测样本集',
    aliases: ['样本队列', '评测集', '样本筛选', '评测样本'],
    roles: ['评测问题', '样本分类', '验收结论'],
    action: 'filter',
    trigger: '按样本分类筛选',
  },
  ReferenceAnswer: {
    label: '参考答案',
    aliases: ['标准答案', '参考答案对照', '比对答案', '金标答案'],
    roles: ['评测问题', '参考答案', '候选回答B'],
    action: 'detail',
    trigger: '核对参考答案',
  },
  BlindVote: {
    label: '双盲投票',
    aliases: ['盲测投票', '盲评投票', '双盲评审', '盲选投票', '匿名对决'],
    roles: ['评测问题', '盲选结果', '候选回答A', '候选回答B'],
    action: 'write',
    trigger: '确认盲选结果',
  },
  EvalRubric: {
    label: '量表评分',
    aliases: ['评分量表', '多维评分', '加权评分', '量规评分', '人工打分'],
    roles: ['评测问题', '评测得分', '候选回答B', '评分标准'],
    action: 'write',
    trigger: '确认评测得分',
  },
  ErrorLabels: {
    label: '错误标注',
    aliases: ['错误归因', '错误标签', '问题标注', '失败标注', '错因标注'],
    roles: ['评测问题', '错误标注', '候选回答B'],
    action: 'write',
    trigger: '确认问题标注',
  },
  RegressionCompare: {
    label: '回归对比',
    aliases: ['回归分析', '回归比较', '基线对比', '版本回归', '分数回归'],
    roles: ['评测问题', '评测得分', '基线分', '样本分类'],
    action: 'filter',
    trigger: '按分数变化筛选',
  },
  QualityGate: {
    label: '质量门槛',
    aliases: ['质量门禁', '准入门槛', '评测门槛', '达标筛选', '质量阈值'],
    roles: ['评测问题', '评测得分', '基线分', '样本分类'],
    action: 'filter',
    trigger: '按达标情况筛选',
  },
  EvalVerdict: {
    label: '验收决策',
    aliases: ['评测验收', '人工验收', '验收裁决', '验收判定', '验收审批'],
    roles: ['评测问题', '验收结论', '评测得分', '验收理由'],
    action: 'write',
    trigger: '确认结论和理由',
  },
} as const
export type EvaluationId = keyof typeof evaluation
export const evaluationIds = Object.keys(evaluation) as EvaluationId[]
export function isEvaluation(id: string): id is EvaluationId {
  return Object.hasOwn(evaluation, id)
}
export function canWriteEvaluation(id: EvaluationId, value: string, group: string, extra: string) {
  if (!value || evaluation[id].action !== 'write') return false
  if (id === 'BlindVote' || id === 'EvalVerdict') return !!group && !!extra
  return !!group
}
