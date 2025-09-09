//@ts-nocheck
import * as React from "react"
import { cn } from "@/lib/utils"

interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
}

const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(({ className, defaultValue, value, onValueChange, children, ...props }, ref) => {
  const [internalValue, setInternalValue] = React.useState(value || defaultValue || '')
  
  const handleValueChange = (newValue: string) => {
    if (onValueChange) {
      onValueChange(newValue)
    } else {
      setInternalValue(newValue)
    }
  }
  
  const currentValue = value || internalValue
  
  const cloneChild = (child: React.ReactElement) => {
    return React.cloneElement(child, { 
      currentValue, 
      onValueChange: handleValueChange,
      children: React.Children.map(child.props.children, (grandChild) => {
        if (React.isValidElement(grandChild)) {
          return React.cloneElement(grandChild, { 
            currentValue, 
            onValueChange: handleValueChange 
          } as any)
        }
        return grandChild
      })
    } as any)
  }
  
  return (
    <div ref={ref} className={cn("", className)} {...props}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return cloneChild(child)
        }
        return child
      })}
    </div>
  )
})
Tabs.displayName = "Tabs"

interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {
  currentValue?: string
  onValueChange?: (value: string) => void
}

const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(({ className, currentValue, onValueChange, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground", className)}
    {...props}
  >
    {React.Children.map(children, (child) => {
      if (React.isValidElement(child)) {
        return React.cloneElement(child, { 
          currentValue, 
          onValueChange 
        } as any)
      }
      return child
    })}
  </div>
))
TabsList.displayName = "TabsList"

interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string
  currentValue?: string
  onValueChange?: (value: string) => void
}

const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(({ className, value, currentValue, onValueChange, ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
      currentValue === value 
        ? "bg-white text-gray-900 shadow-sm border border-gray-200" 
        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100",
      className
    )}
    onClick={() => {
      console.log('Tab clicked:', value, 'Current:', currentValue)
      onValueChange?.(value)
    }}
    data-state={currentValue === value ? "active" : "inactive"}
    {...props}
  />
))
TabsTrigger.displayName = "TabsTrigger"

interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
  currentValue?: string
}

const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(({ className, value, currentValue, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      currentValue !== value && "hidden",
      className
    )}
    data-state={currentValue === value ? "active" : "inactive"}
    {...props}
  />
))
TabsContent.displayName = "TabsContent"

export { Tabs, TabsList, TabsTrigger, TabsContent } 