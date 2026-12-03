"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { cn } from "cn"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import { useOverflow } from "@/hooks/use-overflow"
import { useVisualViewport } from "@/hooks/use-visual-viewport"

/**
 * The element a `CoverPage` covers, for those opened inside it: a pane
 * (an app's main content), so on a wide screen the rest stays in sight.
 * None (`null`), the window.
 */
const CoverPageContainerContext = React.createContext<HTMLElement | null>(null)

/** Sets the element the `CoverPage`s opened inside it cover. */
function CoverPageContainer({
  container,
  children,
}: {
  container: HTMLElement | null
  children: React.ReactNode
}) {
  return (
    <CoverPageContainerContext value={container}>
      {children}
    </CoverPageContainerContext>
  )
}

/** The element `CoverPage`s opened here cover; `null`, the window. */
function useCoverPageContainer() {
  return React.useContext(CoverPageContainerContext)
}

type Box = {
  top: number
  left: number
  width: number
  height: number
  /** Its corners', a card's: the page's too. */
  radius: string
}

/** `element`'s box in the window, kept as it moves or resizes. */
function useBox(element: HTMLElement | null) {
  const [box, setBox] = React.useState<(Box & { of: HTMLElement }) | null>(null)
  React.useLayoutEffect(() => {
    if (!element) return
    const measure = () => {
      const rect = element.getBoundingClientRect()
      const radius = getComputedStyle(element).borderRadius
      setBox((last) =>
        last &&
        last.of === element &&
        last.top === rect.top &&
        last.left === rect.left &&
        last.width === rect.width &&
        last.height === rect.height &&
        last.radius === radius
          ? last
          : {
              of: element,
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.height,
              radius,
            }
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    window.addEventListener("resize", measure)
    window.addEventListener("scroll", measure, true)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", measure)
      window.removeEventListener("scroll", measure, true)
    }
  }, [element])
  // Another element's, from before, is none.
  return box?.of === element ? box : null
}

/**
 * Where what covers `container` (a pane; `null`, the window) goes, in
 * the window's fixed coordinates: its box, cut to what an on-screen
 * keyboard leaves in sight, with its corners, clear of a notch and the
 * home indicator where it reaches them; and whether a keyboard is up.
 */
function useCoverPlace(container: HTMLElement | null) {
  const viewport = useVisualViewport()
  const box = useBox(container)
  const height =
    viewport.height || (typeof window === "undefined" ? 0 : window.innerHeight)
  const top = Math.max(box?.top ?? 0, viewport.top)
  const bottom = Math.min(
    box ? box.top + box.height : height,
    height - viewport.bottom
  )
  const left = box?.left ?? 0
  const width = box?.width ?? (typeof window === "undefined" ? 0 : innerWidth)
  // At the window's top, its header in a system row it may share with
  // the system's status items (a host's shell): past the row's top
  // (`--agent-app-titlebar-top`, else the safe area's), and, at the
  // window's end too, clear of their items (`--agent-app-titlebar-end`).
  const atEnd =
    top <= 0 &&
    (typeof window === "undefined" || left + width >= innerWidth - 1)
  const place: React.CSSProperties = {
    top,
    left,
    width: box?.width ?? "100%",
    height: Math.max(0, bottom - top),
    // A card's corners, as the pane's.
    ...(box ? { borderRadius: box.radius } : {}),
    ...(atEnd
      ? ({
          "--cover-page-end": "var(--agent-app-titlebar-end, 0px)",
        } as React.CSSProperties)
      : {}),
    paddingTop: `max(0px, calc(var(--agent-app-titlebar-top, env(safe-area-inset-top, 0px)) - ${top}px))`,
    paddingBottom: `max(0px, calc(max(var(--agent-app-inset-bottom, 0px), env(safe-area-inset-bottom, 0px)) - ${height - bottom}px))`,
  }
  return { place, keyboard: viewport.bottom > 0 }
}

/**
 * A page over its container (a pane, or the window) on a touch-first
 * screen, for what has a search, a text field or a long list: a header
 * that stays (back at the start, the title in the middle, an action at
 * the end), a search under it where there is one, and what scrolls,
 * ending at the on-screen keyboard's top edge, so nothing moves as the
 * keyboard comes and goes. A modal dialog: Escape and back close it.
 */
function CoverPage({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="cover-page" {...props} />
}

function CoverPageTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="cover-page-trigger" {...props} />
}

function CoverPageClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="cover-page-close" {...props} />
}

function CoverPageContent({
  container: containerProp,
  className,
  style,
  children,
  ...props
}: DialogPrimitive.Popup.Props & {
  /**
   * What it covers: an element; `null`, the window. By default the
   * nearest `CoverPageContainer`'s, else the window.
   */
  container?: HTMLElement | null
}) {
  const given = useCoverPageContainer()
  const container = containerProp === undefined ? given : containerProp
  const { place, keyboard } = useCoverPlace(container)
  return (
    <DialogPrimitive.Portal data-slot="cover-page-portal">
      <DialogPrimitive.Popup
        data-slot="cover-page-content"
        data-keyboard={keyboard ? "" : undefined}
        className={cn(
          "fixed z-50 flex flex-col overflow-hidden bg-popover text-sm text-popover-foreground motion-pop outline-none data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
          className
        )}
        style={
          typeof style === "function"
            ? (state) => ({ ...place, ...style(state) })
            : { ...place, ...style }
        }
        {...props}
      >
        {children}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}

/**
 * Its header, 56px, that stays: `CoverPageBack` at the start, the
 * `CoverPageTitle` in the middle whatever is either side, a
 * `CoverPageAction` at the end.
 */
function CoverPageHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="cover-page-header"
      className={cn(
        "grid h-14 shrink-0 grid-cols-[minmax(max-content,1fr)_minmax(0,auto)_minmax(max-content,1fr)] items-center gap-2 border-b ps-2",
        // Clear of a system's status items at the window's top end.
        "pe-[calc(var(--cover-page-end,0px)+--spacing(2))]",
        className
      )}
      {...props}
    />
  )
}

/** Back, at the header's start: an arrow, named; it closes the page. */
function CoverPageBack({
  label = "Back",
  className,
  ...props
}: DialogPrimitive.Close.Props & {
  /** Its name: "Back", or "Close". */
  label?: string
}) {
  return (
    <DialogPrimitive.Close
      data-slot="cover-page-back"
      render={
        <Button
          variant="ghost"
          size="icon"
          className={cn("col-start-1 justify-self-start", className)}
        />
      }
      {...props}
    >
      <HugeiconsIcon
        icon={ArrowLeft01Icon}
        strokeWidth={2}
        className="rtl:-scale-x-100"
      />
      <span className="sr-only">{label}</span>
    </DialogPrimitive.Close>
  )
}

/** Its title, in the header's middle, cut short where it is long. */
function CoverPageTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="cover-page-title"
      className={cn(
        "col-start-2 min-w-0 truncate text-center font-heading text-base font-medium",
        className
      )}
      {...props}
    />
  )
}

/**
 * At the header's end: what it is opened for ("Done", "Save"), a
 * button or two; or a text button that closes it at the start
 * (`start`): "Cancel", in place of `CoverPageBack`.
 */
function CoverPageAction({
  start = false,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  /** At the header's start, in place of `CoverPageBack`. */
  start?: boolean
}) {
  return (
    <div
      data-slot="cover-page-action"
      className={cn(
        "flex items-center gap-1",
        start
          ? "col-start-1 justify-self-start"
          : "col-start-3 justify-self-end",
        className
      )}
      {...props}
    />
  )
}

/** A search field's place, under the header, that stays. */
function CoverPageSearch({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="cover-page-search"
      className={cn("shrink-0 border-b p-2", className)}
      {...props}
    />
  )
}

/**
 * What scrolls, to the keyboard's top edge, or the page's foot;
 * reachable by the keyboard while it scrolls.
 */
function CoverPageBody({
  className,
  ref,
  tabIndex,
  ...props
}: React.ComponentProps<"div">) {
  const [watch, overflows] = useOverflow<HTMLDivElement>()
  const setRef = React.useCallback(
    (element: HTMLDivElement | null) => {
      const unwatch = watch(element)
      if (typeof ref === "function") ref(element)
      else if (ref) ref.current = element
      return unwatch
    },
    [ref, watch]
  )
  return (
    <div
      ref={setRef}
      tabIndex={tabIndex ?? (overflows ? 0 : undefined)}
      data-slot="cover-page-body"
      className={cn(
        "min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
        className
      )}
      {...props}
    />
  )
}

/** Under what scrolls, kept in sight: a line about it, or its buttons. */
function CoverPageFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="cover-page-footer"
      className={cn("shrink-0 border-t px-4 py-3", className)}
      {...props}
    />
  )
}

export {
  CoverPage,
  CoverPageAction,
  CoverPageBack,
  CoverPageBody,
  CoverPageClose,
  CoverPageContainer,
  CoverPageContent,
  CoverPageFooter,
  CoverPageHeader,
  CoverPageSearch,
  CoverPageTitle,
  CoverPageTrigger,
  useCoverPageContainer,
  useCoverPlace,
}
