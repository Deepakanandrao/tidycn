import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button tcn-btn",
  {
    variants: {
      variant: {
        default: "tcn-btn-primary",
        outline:
          "tcn-btn-outline",
        secondary:
          "tcn-btn-secondary",
        ghost:
          "tcn-btn-ghost",
        destructive:
          "tcn-btn-destructive",
        link: "tcn-btn-link",
      },
      size: {
        default:
          "tcn-btn-md",
        xs: "tcn-btn-xs",
        sm: "tcn-btn-sm",
        lg: "tcn-btn-lg",
        icon: "tcn-btn-icon",
        "icon-xs":
          "tcn-btn-icon-xs",
        "icon-sm":
          "tcn-btn-icon-sm",
        "icon-lg": "tcn-btn-icon-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
