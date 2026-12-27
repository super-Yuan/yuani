import { useState } from 'react'
import { Camera, Check } from 'lucide-react'
import { Form, FormField, Input, Button, Badge, Card, FormList, Select } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const panel = {
  ...stack,
  padding: 16,
  gap: 8,
  background: 'var(--yuani-canvas)',
  borderRadius: 12,
  overflowWrap: 'anywhere',
} as const

const crew = ['林晨', '卫青']
const jobs = ['摄影', '灯光', '造型', '后期']
export default function CrewForm() {
  const [saved, save] = useState<string[]>([])
  return (
    <Card style={stack}>
      <div style={row}>
        <Camera aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>海岸拍摄计划</strong>
        <Badge tone={saved.length ? 'success' : 'primary'}>
          {saved.length ? '名单已确认' : '现场分工'}
        </Badge>
      </div>
      <Form
        aria-label="摄影小组"
        onValuesChange={() => save([])}
        validate={(data) => {
          const names = new Set<string>()
          const errors: Record<string, string> = {}
          for (const [key, value] of data) {
            if (!key.endsWith('.name')) continue
            const name = String(value).trim()
            if (value && !name) errors[key] = '姓名不能全是空格。'
            if (name && names.has(name)) errors[key] = '这位成员已在名单中。'
            names.add(name)
          }
          return errors
        }}
        onFinish={(_, values) => {
          const people = values.crew as { name: string; job: string }[]
          save(people.map((person) => person.name + ' · ' + person.job))
        }}
      >
        <FormList
          name="crew"
          label="成员"
          initialCount={2}
          min={1}
          max={5}
          renderItem={({ name, key }) => (
            <>
              <FormField name={name + '.name'} label="姓名" required>
                <Input placeholder="成员姓名" maxLength={12} defaultValue={crew[key] ?? ''} />
              </FormField>
              <FormField name={name + '.job'} label="分工" required>
                <Select defaultValue={jobs[key % jobs.length]}>
                  {jobs.map((job) => (
                    <option key={job}>{job}</option>
                  ))}
                </Select>
              </FormField>
            </>
          )}
        />
        <div style={row}>
          <Button type="reset" variant="secondary">
            恢复名单
          </Button>
          <Button type="submit" style={{ flex: '1 0 auto' }}>
            确认分工
          </Button>
        </div>
      </Form>
      {!!saved.length && (
        <div role="status" style={panel}>
          {saved.map((person) => (
            <span key={person} style={row}>
              <Check aria-hidden size={15} color="var(--yuani-success-text)" />
              {person}
            </span>
          ))}
        </div>
      )}
    </Card>
  )
}
