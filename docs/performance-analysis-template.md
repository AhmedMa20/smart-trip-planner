# Performance analysis (150–250 words)

**Dataset:** [state exact number of activities and environment]

**Observed bottleneck:** [describe what the profiler actually showed]

**Changes applied:** Activity cards are wrapped in React.memo. Derived day totals and filtered activity lists are calculated with useMemo. Event handlers that are passed to memoized children use useCallback where appropriate. Activity and conflict dialog content is loaded lazily.

**Measured result:** [insert before/after render duration or bundle sizes from your actual trace]

**Remaining limitation:** [describe any remaining long task, rerender, or virtualization work]

Replace this template with measured evidence. Do not invent profiler measurements.