import { cn } from "cn"

import { Loader2Icon } from "lucide-react"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Loader2Icon
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn("tcn-spinner tcn-size-set", className)}
      {...props}
    />
  )
}

export { Spinner }
