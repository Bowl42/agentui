"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  CoverPage,
  CoverPageAction,
  CoverPageBody,
  CoverPageClose,
  CoverPageContent,
  CoverPageHeader,
  CoverPageTitle,
} from "@/components/cover-page"
import { useIsMobile } from "@/hooks/use-mobile"
import { useTouchFirst } from "@/hooks/use-touch-first"

type FieldDialogLabels = {
  save: string
  cancel: string
}

const defaultLabels: FieldDialogLabels = { save: "Save", cancel: "Cancel" }

/**
 * A dialog of a field or two and Save, e.g. a rename: a form, Enter
 * saves. With a mouse, a dialog, Cancel and Save at its foot, the
 * first field focused. On a touch-first screen no field is focused as
 * it opens (the keyboard comes as the reader taps one); a phone's is a
 * page over its pane (`CoverPage`), Cancel and Save in its header, a
 * wider screen's a dialog in the middle of what the keyboard leaves.
 * The app saves in `onSave` and closes it.
 */
function FieldDialog({
  open,
  onOpenChange,
  title,
  description,
  onSave,
  canSave = true,
  pending = false,
  labels: labelsProp,
  className,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  description?: React.ReactNode
  /** On Save or Enter. */
  onSave: () => void
  /** Whether Save is enabled, e.g. not while the name is empty. */
  canSave?: boolean
  /** While it saves: Save disabled, the form busy. */
  pending?: boolean
  labels?: Partial<FieldDialogLabels>
  className?: string
  /** Its fields, as `Field`s. */
  children: React.ReactNode
}) {
  const labels = { ...defaultLabels, ...labelsProp }
  const touch = useTouchFirst()
  const mobile = useIsMobile()
  const page = touch && mobile
  const formId = React.useId()
  const popup = React.useRef<HTMLDivElement>(null)
  const form = (
    <form
      id={formId}
      data-slot="field-dialog-form"
      aria-busy={pending || undefined}
      className={cn("flex flex-col gap-4", className)}
      onSubmit={(event) => {
        event.preventDefault()
        if (canSave && !pending) onSave()
      }}
    >
      {children}
    </form>
  )
  const save = (
    <Button type="submit" form={formId} disabled={!canSave || pending}>
      {labels.save}
    </Button>
  )
  // The first field with a mouse; on a touch-first screen the popup.
  const initialFocus = () =>
    touch
      ? (popup.current ?? true)
      : (popup.current?.querySelector<HTMLElement>(
          "input, textarea, select, [contenteditable]"
        ) ?? true)
  if (page)
    return (
      <CoverPage open={open} onOpenChange={onOpenChange}>
        <CoverPageContent ref={popup} initialFocus={initialFocus}>
          <CoverPageHeader>
            <CoverPageAction start>
              <CoverPageClose render={<Button variant="ghost" />}>
                {labels.cancel}
              </CoverPageClose>
            </CoverPageAction>
            <CoverPageTitle>{title}</CoverPageTitle>
            <CoverPageAction>{save}</CoverPageAction>
          </CoverPageHeader>
          <CoverPageBody className="flex flex-col gap-4 p-4">
            {description && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}
            {form}
          </CoverPageBody>
        </CoverPageContent>
      </CoverPage>
    )
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={popup}
        initialFocus={initialFocus}
        showCloseButton={false}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <DialogBody>{form}</DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            {labels.cancel}
          </DialogClose>
          {save}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { FieldDialog, type FieldDialogLabels }
