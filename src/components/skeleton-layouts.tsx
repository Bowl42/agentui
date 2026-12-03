import * as React from "react"
import { cn } from "cn"

import { Field } from "@/components/ui/field"
import { Item, ItemContent, ItemMedia } from "@/components/ui/item"
import { Skeleton } from "@/components/ui/skeleton"

/**
 * Lines of text not here yet, each a thin rounded bar on a line of the
 * text's height (`h-lh`), so the place is as tall as the text will be.
 * `widths`, one a line, its last shortest as a paragraph's.
 */
function SkeletonLines({
  widths = ["w-4/5", "w-3/5", "w-2/3"],
  className,
  ...props
}: React.ComponentProps<"div"> & {
  /** Each line's width, a class: "w-4/5". */
  widths?: readonly string[]
}) {
  return (
    <div
      data-slot="skeleton-lines"
      aria-hidden="true"
      className={cn("flex flex-col", className)}
      {...props}
    >
      {widths.map((width, index) => (
        <div key={index} className="flex h-lh items-center">
          {/* grid: mark */}
          <Skeleton className={cn("h-2.5 rounded-full", width)} />
        </div>
      ))}
    </div>
  )
}

/**
 * A conversation not here yet: a message asked, at the end edge in a
 * bubble the user's size, and the lines of an answer, in the
 * conversation's type (16px on lines of 28px). Seen only past a short
 * wait (`animate-wait-in`), so a quick load never flashes it; a status,
 * named by `label` ("Loading conversation").
 */
function ConversationSkeleton({
  label = "Loading conversation",
  className,
  ...props
}: React.ComponentProps<"div"> & {
  /** Its name for screen readers. */
  label?: string
}) {
  return (
    <div
      data-slot="conversation-skeleton"
      role="status"
      aria-label={label}
      className={cn("flex animate-wait-in flex-col gap-6", className)}
      {...props}
    >
      {/* The user's bubble: a line of 28px and 8px each side, past its
          transparent border (as the bubble's, for forced colours). */}
      <Skeleton
        aria-hidden="true"
        className="ms-auto box-content h-11 w-2/5 max-w-span-9 rounded-xl border border-transparent max-sm:rounded-2xl"
      />
      <SkeletonLines className="text-base leading-7" />
    </div>
  )
}

// A line of text's bar, on a line of 20px: an item's, a field's words.
function Bar({
  width,
  className,
}: {
  width: string
  className?: string | undefined
}) {
  return (
    <div className={cn("flex h-5 items-center", className)}>
      {/* grid: mark */}
      <Skeleton className={cn("h-2.5 rounded-full", width)} />
    </div>
  )
}

/**
 * An `Item` not here yet, as tall as it will be: an `Item` of the same
 * `size` and `variant`, its media (`media`: an icon's 16px or an image's
 * square), a bar for its title and one for each line of its description
 * (`description`, their widths; none, one line). Hidden from screen
 * readers: the list it is in says it is loading.
 */
function ItemSkeleton({
  size,
  variant,
  media,
  title = "w-2/5",
  description = [],
  className,
  ...props
}: Omit<React.ComponentProps<typeof Item>, "render" | "children"> & {
  /** Its media's place: an icon's, or an image's square. */
  media?: "icon" | "image"
  /** Its title's width, a class: "w-2/5". */
  title?: string
  /** Each of its description's lines' width, a class: "w-3/5". */
  description?: readonly string[]
}) {
  return (
    <Item
      data-skeleton=""
      aria-hidden="true"
      size={size}
      variant={variant}
      className={className}
      {...props}
    >
      {media && (
        <ItemMedia variant={media}>
          <Skeleton
            className={media === "icon" ? "size-4 rounded-xs" : "size-full"}
          />
        </ItemMedia>
      )}
      <ItemContent>
        <Bar width={title} />
        {description.length > 0 && (
          // An item's description, as the media aligns to it.
          <div data-slot="item-description">
            {description.map((width, index) => (
              <Bar key={index} width={width} />
            ))}
          </div>
        )}
      </ItemContent>
    </Item>
  )
}

/**
 * A `Field` not here yet, as tall as it will be: a `Field` of the same
 * `orientation`, a bar for its label, one for its description where it
 * has one (`description`), and its control's place (`control`: an
 * input's, or a switch's at the row's end). Hidden from screen readers:
 * the form it is in says it is loading.
 */
function FieldSkeleton({
  orientation = "vertical",
  control = "input",
  label = orientation === "horizontal" ? "w-12" : "w-1/4",
  description,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Field>, "children"> & {
  /** Its control: an input's place, or a switch's. */
  control?: "input" | "switch"
  /** Its label's width, a class: "w-1/4"; beside its control, "w-12". */
  label?: string
  /** Its description's width, a class, where it has one. */
  description?: string
}) {
  const words = (
    <>
      <Bar width={label} />
      {description && (
        // Nearer its label over a control, as a field's description is.
        <Bar
          width={description}
          className={orientation === "horizontal" ? undefined : "-mt-1"}
        />
      )}
    </>
  )
  return (
    <Field
      data-skeleton=""
      aria-hidden="true"
      orientation={orientation}
      className={className}
      {...props}
    >
      {orientation === "horizontal" ? (
        // The words taking the row, as a label's do; beside the control's
        // middle when one line.
        <div
          data-slot="field-content"
          className={cn(
            "flex min-w-16 flex-1 flex-col gap-0.5",
            !description && "self-center"
          )}
        >
          {words}
        </div>
      ) : (
        words
      )}
      {control === "switch" ? (
        <Skeleton className="h-4 w-8 shrink-0 rounded-full" />
      ) : (
        <Skeleton
          className={cn(
            "h-8 rounded-lg",
            orientation === "horizontal" && "w-48 min-w-0 shrink"
          )}
        />
      )}
    </Field>
  )
}

export { ConversationSkeleton, FieldSkeleton, ItemSkeleton, SkeletonLines }
