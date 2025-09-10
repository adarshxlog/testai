import * as React from "react"
import { cn } from "@/lib/utils"

const EditingChatTextarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  const [height, setHeight] = React.useState('auto') 

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`; 
  }

  return (
    <textarea
      className={cn(
        "flex w-full rounded-md border-none bg-transparent px-3 py-2 shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-0 focus:border-none resize-none",
        className
      )}
      ref={ref}
      onInput={handleInput}
      {...props}
    />
  )
})

EditingChatTextarea.displayName = "Editing Chat Text area"

export { EditingChatTextarea }
