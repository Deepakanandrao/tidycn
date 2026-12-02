import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("tcn-skeleton", className)}
      {...props}
    />
  )
}

export { Skeleton }
