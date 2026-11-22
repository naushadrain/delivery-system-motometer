/**
 * Vertical progress list used by the order and delivery detail pages.
 * The first `completed` steps are marked done; the rest are still pending.
 */
export function Timeline({
    steps,
    completed,
    completedLabel = "Completed",
    pendingLabel = "Pending",
}: {
    steps: string[];
    completed: number;
    completedLabel?: string;
    pendingLabel?: string;
}) {
    return (
        <div className="space-y-4">
            {steps.map((step, index) => {
                const isDone = index < completed;

                return (
                    <div className="flex gap-3" key={step}>
                        <span
                            className={`mt-1 size-3 rounded-full ${isDone ? "bg-brand-blue" : "bg-muted"}`}
                        />

                        <div>
                            <p className="text-sm font-medium">{step}</p>
                            <p className="text-xs text-muted-foreground">
                                {isDone ? completedLabel : pendingLabel}
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
