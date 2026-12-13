# Performance Analysis – 520 Activities

The application was tested using 520 activities in a single day to evaluate the performance of the virtualized activity list.

React Developer Tools Profiler recorded 34 commits during the interaction session. The highest observed render duration among the inspected commits was 10.7 ms (Commit 7). Another inspected commit completed in 4.6 ms, while the VirtualizedActivities component accounted for approximately 0.5 ms of that commit.

The results indicate that the virtualized list can handle a large number of activities without rendering every activity card at once. Instead, it renders the visible items and a small overscan range, reducing the amount of UI work required during updates.

The implementation uses @tanstack/react-virtual with measured item sizes and stable activity IDs as keys. This helps maintain efficient rendering while scrolling through the list.

These results are based on the inspected commits in one development profiling session. They should not be interpreted as the total page-load time or a complete benchmark of every interaction.
