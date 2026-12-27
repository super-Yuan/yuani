import { RadioCards, CheckboxCards, type RadioCardsProps, type CheckboxCardsProps } from './ChoiceCards.tsx'
import { GroupedList, type GroupedListProps } from './GroupedList.tsx'
import { Checkbox as BaseCheckbox, type CheckboxProps as BaseCheckboxProps } from './Elements.tsx'
import { CheckboxGroup, type CheckboxGroupProps } from './CheckboxGroup.tsx'
import { Radio as BaseRadio, type RadioProps as BaseRadioProps } from './Choice.tsx'
import { RadioGroup, type RadioGroupProps } from './RadioGroup.tsx'
import { Badge as BaseBadge, type BadgeProps as BaseBadgeProps } from './Elements.tsx'
import { CountBadge, type CountBadgeProps } from './CountBadge.tsx'
import { Dialog as BaseDialog, type DialogProps as BaseDialogProps } from './Overlay.tsx'
import { Drawer, type DrawerProps } from './Overlay.tsx'
import { Dropdown as BaseDropdown, type DropdownProps as BaseDropdownProps } from './Dropdown.tsx'
import { ContextMenu, type ContextMenuProps } from './ContextMenu.tsx'
import { TimePicker as BaseTimePicker, type TimePickerProps as BaseTimePickerProps } from './TimePicker.tsx'
import { TimeSlots, type TimeSlotsProps } from './TimeSlots.tsx'
import { DurationPicker, type DurationPickerProps } from './DurationPicker.tsx'
import { OrgTree, type OrgTreeProps } from './OrgTree.tsx'
import { CheckTree, type CheckTreeProps } from './CheckTree.tsx'
import { Calendar as CalendarGrid, type CalendarProps as CalendarGridProps } from './CalendarView.tsx'
import { ScheduleCalendar, type ScheduleCalendarProps } from './ScheduleCalendar.tsx'
import { TimeRangePicker, type TimeRangePickerProps } from './TimeRangePicker.tsx'
import { Tree as BaseTree, type TreeProps as BaseTreeProps } from './Tree.tsx'
import { DraggableTree, type DraggableTreeProps } from './DraggableTree.tsx'
import { List as BaseList, type ListProps as BaseListProps } from './List.tsx'
import { SortableList, type SortableListProps } from './SortableList.tsx'
import { VirtualList, type VirtualListProps } from './VirtualList.tsx'

export type CheckboxProps =
  | ({ mode: 'card' } & CheckboxCardsProps)
  | ({ mode?: 'single' } & BaseCheckboxProps)
  | ({ mode: 'group' } & CheckboxGroupProps)
export function Checkbox(props: CheckboxProps) {
  if (props.mode === 'card') {
    const { mode: _, ...rest } = props
    return <CheckboxCards {...rest} />
  }
  if (props.mode === 'group') {
    const { mode: _, ...rest } = props
    return <CheckboxGroup {...rest} />
  }
  const { mode: _, ...rest } = props
  return <BaseCheckbox {...rest} />
}

export type RadioProps =
  | ({ mode: 'card' } & RadioCardsProps)
  | ({ mode?: 'single' } & BaseRadioProps)
  | ({ mode: 'group' } & RadioGroupProps)
export function Radio(props: RadioProps) {
  if (props.mode === 'card') {
    const { mode: _, ...rest } = props
    return <RadioCards {...rest} />
  }
  if (props.mode === 'group') {
    const { mode: _, ...rest } = props
    return <RadioGroup {...rest} />
  }
  const { mode: _, ...rest } = props
  return <BaseRadio {...rest} />
}

export type BadgeProps = ({ mode?: 'status' } & BaseBadgeProps) | ({ mode: 'count' } & CountBadgeProps)
export function Badge(props: BadgeProps) {
  if (props.mode === 'count') {
    const { mode: _, ...rest } = props
    return <CountBadge {...rest} />
  }
  const { mode: _, ...rest } = props
  return <BaseBadge {...rest} />
}

export type DialogProps = ({ mode?: 'dialog' } & BaseDialogProps) | ({ mode: 'drawer' } & DrawerProps)
export function Dialog(props: DialogProps) {
  if (props.mode === 'drawer') {
    const { mode: _, ...rest } = props
    return <Drawer {...rest} />
  }
  const { mode: _, ...rest } = props
  return <BaseDialog {...rest} />
}

export type DropdownProps =
  | ({ mode?: 'click' } & BaseDropdownProps)
  | ({ mode: 'context' } & ContextMenuProps)
export function Dropdown(props: DropdownProps) {
  if (props.mode === 'context') {
    const { mode: _, ...rest } = props
    return <ContextMenu {...rest} />
  }
  const { mode: _, ...rest } = props
  return <BaseDropdown {...rest} />
}

export type CalendarProps =
  | ({ mode?: 'date' } & CalendarGridProps)
  | ({ mode: 'schedule' } & ScheduleCalendarProps)
export function Calendar(props: CalendarProps) {
  if (props.mode === 'schedule') {
    const { mode: _, ...rest } = props
    return <ScheduleCalendar {...rest} />
  }
  const { mode: _, ...rest } = props
  return <CalendarGrid {...rest} />
}
export type TimePickerProps =
  | ({ mode: 'slots' } & TimeSlotsProps)
  | ({ mode: 'duration' } & DurationPickerProps)
  | ({ mode?: 'single' } & BaseTimePickerProps)
  | ({ mode: 'range' } & TimeRangePickerProps)
export function TimePicker(props: TimePickerProps) {
  if (props.mode === 'slots') {
    const { mode: _, ...rest } = props
    return <TimeSlots {...rest} />
  }
  if (props.mode === 'duration') {
    const { mode: _, ...rest } = props
    return <DurationPicker {...rest} />
  }
  if (props.mode === 'range') {
    const { mode: _, ...rest } = props
    return <TimeRangePicker {...rest} />
  }
  const { mode: _, ...rest } = props
  return <BaseTimePicker {...rest} />
}

export type TreeProps =
  | ({ mode: 'organization' } & OrgTreeProps)
  | ({ mode: 'checkable' } & CheckTreeProps)
  | ({ mode?: 'regular' } & BaseTreeProps)
  | ({ mode: 'draggable' } & DraggableTreeProps)
export function Tree(props: TreeProps) {
  if (props.mode === 'checkable') {
    const { mode: _, ...rest } = props
    return <CheckTree {...rest} />
  }
  if (props.mode === 'organization') {
    const { mode: _, ...rest } = props
    return <OrgTree {...rest} />
  }

  if (props.mode === 'draggable') {
    const { mode: _, ...rest } = props
    return <DraggableTree {...rest} />
  }
  const { mode: _, ...rest } = props
  return <BaseTree {...rest} />
}

export type ListProps<T> =
  | GroupedListProps<T>
  | ({ mode?: 'regular' } & BaseListProps<T>)
  | ({ mode: 'sortable' } & SortableListProps<T>)
  | ({ mode: 'virtual' } & VirtualListProps<T>)
export function List<T>(props: ListProps<T>) {
  if (props.mode === 'grouped' || props.mode === 'indexed') return <GroupedList {...props} />
  if (props.mode === 'sortable') {
    const { mode: _, ...rest } = props
    return <SortableList {...rest} />
  }
  if (props.mode === 'virtual') {
    const { mode: _, ...rest } = props
    return <VirtualList {...rest} />
  }
  const { mode: _, ...rest } = props
  return <BaseList {...rest} />
}
