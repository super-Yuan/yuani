import { Comment, h, isRef, normalizeClass, normalizeStyle, onBeforeUnmount, onMounted, onUpdated } from 'vue'

// A listener can be passed as a Vue template ref, an element callback or a stable
// element holder shared by a group of controls (e.g. a popover and its trigger).
export function attach(target, node) {
  if (typeof target === 'function') target(node)
  else if (isRef(target)) target.value = node
  else if (target) target.current = node
}

const inputNames = {
  readonly: 'readOnly',
  autofocus: 'autoFocus',
  autocomplete: 'autoComplete',
  maxlength: 'maxLength',
  minlength: 'minLength',
  inputmode: 'inputMode',
  tabindex: 'tabIndex',
  onKeydown: 'onKeyDown',
  onKeyup: 'onKeyUp',
  onPointerdown: 'onPointerDown',
  onMousedown: 'onMouseDown',
}
const flags = new Set([
  'allowBranch', 'previewable', 'destroyOnHidden', 'columnPinning', 'manualFiltering',
  'showStops', 'showTooltip', 'allowHalf', 'showText', 'showScore',
  'remote', 'copySelection', 'bookmarked', 'menu', 'allowCustom',
  'paused',
  'streaming',
  'disabled',
  'readOnly',
  'required',
  'autoFocus',
  'multiple',
  'checked',
  'block',
  'loading',
  'open',
  'closable',
  'animated',
  'horizontal',
  'vertical',
  'virtual',
  'searchable',
  'checkStrictly',
  'lowerIsBetter',
  'leafOnly',
  'showPath',
  'autoSize',
  'showCount',
  'clearable',
  'stickyHeader',
  'rowSelection',
  'reorderable',
  'resizable',
  'checkAll','hideSearch','caseSensitive','hideActions','checkable','multiline','defaultChecked','allowNegative','shortcut','defaultOpen','copyable','collapseUnchanged',
  'allowEmpty', 'clearOnSend', 'busy', 'compact', 'defaultExpanded', 'searchable',
  'showValues','preserveRows','allowReplace',
  'syncScroll', 'defaultSyncScroll', 'follow',
  'indeterminate', 'hoverable', 'bordered', 'lazy', 'destroyOnClose', 'allowCollapse', 'accordion',
  'showTotal', 'showQuickJumper', 'hideOnSinglePage', 'navigable', 'iconOnly',
  'followCursor', 'arrow', 'closeOnEscape', 'closeOnBackdrop', 'expanded', 'autoPlay', 'showDots', 'loop', 'showArrows', 'swipeable',
  'allowCreate','editable','manualSorting','multiSort','columnSettings','cellSelection','viewManager','pasteable',
  'autoSave','showChanges','pastable','autoUpload','draggable','maximizable','fullscreen','collapsible',
])

export function inputs({ attrs, slots }, exposed, scoped = false) {
  const props = {}
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') props.className = normalizeClass(value)
    else if (key === 'style') props.style = normalizeStyle(value)
    else if (key === 'elementRef') props.ref = value
    else if (/^(aria-|data-)/.test(key)) props[key] = value
    else {
      const name = key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())
      const prop = Object.hasOwn(inputNames, name) ? inputNames[name] : name
      // ChatLayout accepts <ChatLayout empty> with a welcome slot. Other
      // controls use empty="" as a deliberately blank fallback message.
      const chatEmpty = prop === 'empty' && (attrs.welcome !== undefined || slots.welcome !== undefined)
      props[prop] = value === '' && (flags.has(prop) || chatEmpty) ? true : value
    }
  }
  for(const name of ['title','description','leading','status','extra','navigation','main','aside','footer','header','welcome','checkedIcon','uncheckedIcon','cover','icon','prefix','suffix','collapsedContent']){
    if(slots[name]&&!(name in props))props[name]=slots[name]()
  }
  if (slots.cell && !props.renderCell) props.renderCell = slots.cell
  for (const name of ['open', 'expanded']) {
    const update = props['onUpdate:' + name]
    if (typeof update !== 'function') continue
    const event = name === 'open' ? 'onOpenChange' : 'onExpandedChange'
    const change = props[event]
    delete props['onUpdate:' + name]
    props[event] = (value, ...args) => {
      update(value)
      change?.(value, ...args)
    }
  }
  if (slots.default && scoped) props.children = slots.default
  else if (slots.default) {
    const nodes = slots.default().filter((node) => node.type !== Comment)
    if (nodes.length) props.children = nodes.length === 1 ? nodes[0] : nodes
  }
  if (exposed) props.ref ??= exposed
  if ('onUpdate:checked' in props) {
    const update = props['onUpdate:checked']
    const change = props.onChange
    delete props['onUpdate:checked']
    props.onChange = event => {
      update?.(event.currentTarget.checked)
      change?.(event)
    }
  }
  if ('modelValue' in props) {
    const { modelValue, 'onUpdate:modelValue': update } = props
    delete props.modelValue
    delete props['onUpdate:modelValue']
    if ('checkedValue' in props || 'uncheckedValue' in props) {
      props.checked = Object.is(modelValue, props.checkedValue ?? true)
      const change = props.onValueChange
      props.onValueChange = (value, checked) => {
        update?.(value)
        change?.(value, checked)
      }
      return props
    }
    const field = typeof modelValue === 'boolean' ? 'checked' : 'value'
    props[field] = modelValue
    if (update) {
      const change = props.onChange
      props.onChange = (value, ...args) => {
        update(value?.target ? value.target[field] : value)
        change?.(value, ...args)
      }
    }
  }
  return props
}

export function exposeHandle(ctx) {
  let value
  ctx.expose(
    new Proxy(
      {},
      {
        has: (_, key) => value != null && key in value,
        get: (_, key) => (typeof value?.[key] === 'function' ? value[key].bind(value) : value?.[key]),
      },
    ),
  )
  return (node) => {
    value = node
  }
}

function changed(keys, previous) {
  return (
    !keys ||
    !previous ||
    keys.length !== previous.length ||
    keys.some((value, i) => !Object.is(value, previous[i]))
  )
}

export function derive() {
  let previous, value
  return (read, keys) => {
    if (changed(keys, previous)) {
      value = read()
      previous = keys
    }
    return value
  }
}

// DOM measurement and animation must run after Vue has patched the tree.
// Dispose the old observer / timer before the next measurement and on unmount.
export function afterPatch() {
  let previous, pending, dispose
  const flush = () => {
    if (!pending) return
    const { run, keys } = pending
    pending = undefined
    previous = keys
    if (typeof dispose === 'function') dispose()
    dispose = run()
  }
  onMounted(flush)
  onUpdated(flush)
  onBeforeUnmount(() => {
    if (typeof dispose === 'function') dispose()
  })
  return (run, keys) => {
    pending = changed(keys, previous) ? { run, keys } : undefined
  }
}

const unitless =
  /^(animationIterationCount|aspectRatio|borderImageOutset|borderImageSlice|borderImageWidth|boxFlex|columnCount|columns|flex|flexGrow|flexShrink|fontWeight|gridArea|gridColumn.*|gridRow.*|lineClamp|lineHeight|opacity|order|orphans|scale|tabSize|widows|zIndex|zoom|fillOpacity|floodOpacity|stopOpacity|strokeDasharray|strokeDashoffset|strokeMiterlimit|strokeOpacity|strokeWidth|WebkitLineClamp)$/
const svg =
  /^(stroke[A-Z]|fillRule|fillOpacity|clipRule|clipPath$|textAnchor|dominantBaseline|baselineShift|vectorEffect|stopColor|stopOpacity|colorInterpolation|shapeRendering|marker(Start|Mid|End)|fontSize|fontWeight|fontFamily|letterSpacing|pointerEvents|alignmentBaseline|paintOrder)/
export function styleUnits(style) {
  if (!style || typeof style !== 'object') return style
  const result = {}
  for (const [name, value] of Object.entries(style)) {
    result[name] =
      typeof value === 'number' && value && !name.startsWith('--') && !unitless.test(name)
        ? value + 'px'
        : value
  }
  return result
}

export function attributes(tag, props) {
  if (!props) return null
  const attrs = {}
  for (let [key, value] of Object.entries(props)) {
    if (key === 'children') continue
    if (key === 'className') key = 'class'
    else if (key === 'htmlFor') key = 'for'
    else if (key === 'style') value = styleUnits(value)
    else if (key === 'dangerouslySetInnerHTML') {
      key = 'innerHTML'
      value = value?.__html
    } else if (key === 'ref' && value && typeof value === 'object' && !isRef(value)) {
      attrs.ref = (node) => attach(value, node)
      continue
    } else if (/^on[A-Z]/.test(key)) {
      const name = key.slice(2).replace(/Capture$/, '')
      const event =
        name === 'DoubleClick'
          ? 'dblclick'
          : name === 'Change' &&
              (tag === 'textarea' || (tag === 'input' && !['checkbox', 'radio', 'file'].includes(props.type)))
            ? 'input'
            : name.toLowerCase()
      key = 'on' + event[0].toUpperCase() + event.slice(1) + (key.endsWith('Capture') ? 'Capture' : '')
    } else if (svg.test(key)) key = key.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase())
    attrs[key] = value
  }
  return attrs
}

// Spread attributes may contain the default slot. Extract it before creating
// the element so that Vue never serializes slot content into a DOM attribute.
export function content(nodes) {
  return { default: () => nodes }
}

export function element(tag, props, children = props?.children) {
  if (typeof tag !== 'string') {
    const { className, ref, children: _, ...rest } = props ?? {}
    if (className != null) rest.class = className
    if (ref) rest.elementRef = ref
    // A scoped slot may arrive directly through a props spread.
    // Preserve the callable itself so the receiving component supplies its dataset.
    if (typeof children === 'function') return h(tag, { ...rest, children })
    if (Array.isArray(children) && children.length === 1 && typeof children[0] === 'function') {
      return h(tag, { ...rest, children: children[0] })
    }
    return h(tag, rest, children == null ? undefined : { default: () => children })
  }
  return h(tag, attributes(tag, props), children)
}
