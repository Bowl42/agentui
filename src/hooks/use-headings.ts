import * as React from "react"

/** A heading on the page, as the component that renders it registered it. */
type RegisteredHeading = {
  element: HTMLElement
  /** Its text, from its source (e.g. Markdown's tree), not the DOM. */
  text: string
  /** 1 for an h1, … 6. */
  level: number
}

/**
 * The headings shown on the page, registered by the components that
 * render them (Markdown), so outlines and maps find them without querying
 * the DOM. Listeners hear once per task, however many changed.
 */
const headings = new Set<RegisteredHeading>()
const listeners = new Set<() => void>()
let version = 0
let queued = false
let sorted: { version: number; list: RegisteredHeading[] } | null = null

function notify() {
  version++
  if (queued) return
  queued = true
  queueMicrotask(() => {
    queued = false
    for (const listener of listeners) listener()
  })
}

/** Adds a heading; the function returned removes it. */
function registerHeading(heading: RegisteredHeading) {
  headings.add(heading)
  notify()
  return () => {
    headings.delete(heading)
    notify()
  }
}

/** Calls `listener` after headings come, go or change; returns the unsubscribe. */
function subscribeHeadings(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** The headings registered in `container`, down to `maxLevel`, in page order. */
function headingsIn(container: Element, maxLevel = 6): RegisteredHeading[] {
  if (sorted?.version !== version)
    sorted = {
      version,
      list: [...headings].sort((a, b) =>
        a.element.compareDocumentPosition(b.element) &
        Node.DOCUMENT_POSITION_FOLLOWING
          ? -1
          : 1
      ),
    }
  return sorted.list.filter(
    (heading) =>
      heading.level <= maxLevel && container.contains(heading.element)
  )
}

/**
 * Registers the heading `ref` renders while it is mounted and has text;
 * `skip` leaves out one that is not shown (`sr-only`) or not the
 * content's own (footnotes').
 */
function useRegisterHeading(
  ref: React.RefObject<HTMLElement | null>,
  text: string,
  level: number,
  skip = false
) {
  React.useLayoutEffect(() => {
    const element = ref.current
    if (!element || skip || !text) return undefined
    return registerHeading({ element, text, level })
  }, [ref, text, level, skip])
}

export {
  headingsIn,
  registerHeading,
  subscribeHeadings,
  useRegisterHeading,
  type RegisteredHeading,
}
