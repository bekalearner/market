"use client"

import * as React from "react"
import { Tooltip as RechartsTooltip } from "recharts"
import { cn } from "@/shared/lib/utils"

export type ChartConfig = Record<string, { label: string; color: string }>

type ChartContainerProps = React.ComponentProps<"div"> & { config: ChartConfig }

const ChartContainer = React.forwardRef<HTMLDivElement, ChartContainerProps>(
  ({ className, config, children, ...props }, ref) => {
    const cssVars = Object.entries(config).reduce((vars, [key, value]) => {
      vars[`--color-${key}`] = value.color
      return vars
    }, {} as Record<string, string>)

    return (
      <div ref={ref} className={cn("w-full", className)} style={cssVars as React.CSSProperties} {...props}>
        {children}
      </div>
    )
  }
)
ChartContainer.displayName = "ChartContainer"

const ChartTooltip = RechartsTooltip

export { ChartContainer, ChartTooltip }
