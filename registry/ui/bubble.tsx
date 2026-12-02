import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

function BubbleGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="bubble-group"
      className={cn("tcn-bubble-group", className)}
      {...props}
    />
  )
}

const bubbleVariants = cva(
  "group/bubble tcn-bubble",
  {
    variants: {
      variant: {
        default:
          "tcn-bubble-default",
        secondary:
          "tcn-bubble-secondary",
        muted:
          "tcn-bubble-muted",
        tinted:
          "tcn-bubble-tinted",
        outline:
          "tcn-bubble-outline",
        ghost:
          "tcn-bubble-ghost",
        destructive:
          "tcn-bubble-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Bubble({
  variant = "default",
  align = "start",
  className,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof bubbleVariants> & {
    align?: "start" | "end"
  }) {
  return (
    <div
      data-slot="bubble"
      data-variant={variant}
      data-align={align}
      className={cn(bubbleVariants({ variant }), className)}
      {...props}
    />
  )
}

function BubbleContent({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "tcn-bubble-content",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "bubble-content",
    },
  })
}

const bubbleReactionsVariants = cva(
  "tcn-bubble-reactions",
  {
    variants: {
      side: {
        top: "tcn-bubble-reactions-side-top",
        bottom: "tcn-bubble-reactions-side-bottom",
      },
      align: {
        start: "tcn-bubble-reactions-align-start",
        end: "tcn-bubble-reactions-align-end",
      },
    },
    defaultVariants: {
      side: "bottom",
      align: "end",
    },
  }
)

function BubbleReactions({
  side = "bottom",
  align = "end",
  className,
  ...props
}: React.ComponentProps<"div"> & {
  align?: "start" | "end"
  side?: "top" | "bottom"
}) {
  return (
    <div
      data-slot="bubble-reactions"
      data-align={align}
      data-side={side}
      className={cn(bubbleReactionsVariants({ side, align }), className)}
      {...props}
    />
  )
}

export { BubbleGroup, Bubble, BubbleContent, BubbleReactions }
