export interface StepperItem {
  id: string;
  title: string;
  subtitle?: string;
}

export interface SculptedStepperProps {
  steps: StepperItem[];
  activeIndex: number;
  onStepClick?: (index: number) => void;
  orientation?: "horizontal" | "vertical";
  className?: string;
}

export function SculptedStepper({
  steps,
  activeIndex,
  onStepClick,
  orientation = "horizontal",
  className = "",
}: SculptedStepperProps) {
  const isVertical = orientation === "vertical";

  if (isVertical) {
    return (
      <ol
        aria-label="进度步骤"
        className={`flex flex-col ${className}`}
      >
        {steps.map((step, idx) => {
          const isCompleted = idx < activeIndex;
          const isActive = idx === activeIndex;
          const isLast = idx === steps.length - 1;

          return (
            <li key={step.id} className="flex items-stretch gap-3.5">
              <div className="flex flex-col items-center">
                <StepBadge
                  index={idx}
                  title={step.title}
                  isCompleted={isCompleted}
                  isActive={isActive}
                  onClick={onStepClick ? () => onStepClick(idx) : undefined}
                />
                {!isLast && (
                  <div
                    aria-hidden="true"
                    className="relative my-1.5 min-h-6 w-2 flex-1 overflow-hidden rounded-full bg-surface-2"
                  >
                    <div
                      className={`absolute top-0 w-full rounded-full bg-accent motion-safe:transition-[height] motion-safe:duration-350 motion-safe:ease-atelier ${
                        isCompleted ? "h-full" : "h-0"
                      }`}
                    />
                  </div>
                )}
              </div>

              <div className={`min-w-0 flex-1 ${isLast ? "pb-0" : "pb-5"}`}>
                {onStepClick ? (
                  <button
                    type="button"
                    aria-current={isActive ? "step" : undefined}
                    onClick={() => onStepClick(idx)}
                    className="forma-action cursor-pointer rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <div
                      className={`text-[13px] font-semibold tracking-tight motion-safe:transition-colors ${
                        isActive || isCompleted ? "text-ink" : "text-ink-3"
                      }`}
                    >
                      {step.title}
                    </div>
                    {step.subtitle && (
                      <div className="mt-0.5 text-xs text-ink-2">
                        {step.subtitle}
                      </div>
                    )}
                  </button>
                ) : (
                  <div>
                    <div
                      className={`text-[13px] font-semibold tracking-tight ${
                        isActive || isCompleted ? "text-ink" : "text-ink-3"
                      }`}
                    >
                      {step.title}
                    </div>
                    {step.subtitle && (
                      <div className="mt-0.5 text-xs text-ink-2">
                        {step.subtitle}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <ol
      aria-label="进度步骤"
      className={`flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-2 ${className}`}
    >
      {steps.map((step, idx) => {
        const isCompleted = idx < activeIndex;
        const isActive = idx === activeIndex;
        const isLast = idx === steps.length - 1;

        return (
          <li
            key={step.id}
            className={`flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2.5 ${
              isLast ? "sm:shrink-0" : "sm:flex-1"
            }`}
          >
            <div className="flex items-center gap-2 sm:w-full">
              <StepBadge
                index={idx}
                title={step.title}
                isCompleted={isCompleted}
                isActive={isActive}
                onClick={onStepClick ? () => onStepClick(idx) : undefined}
              />
              {!isLast && (
                <div
                  aria-hidden="true"
                  className="hidden h-2 flex-1 overflow-hidden rounded-full bg-surface-2 sm:block"
                >
                  <div
                    className={`h-full rounded-full bg-accent motion-safe:transition-[width] motion-safe:duration-350 motion-safe:ease-atelier ${
                      isCompleted ? "w-full" : "w-0"
                    }`}
                  />
                </div>
              )}
            </div>

            <div className="min-w-0 sm:pr-2">
              {onStepClick ? (
                <button
                  type="button"
                  aria-current={isActive ? "step" : undefined}
                  onClick={() => onStepClick(idx)}
                  className="forma-action cursor-pointer rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <div
                    className={`text-[13px] font-semibold tracking-tight motion-safe:transition-colors ${
                      isActive || isCompleted ? "text-ink" : "text-ink-3"
                    }`}
                  >
                    {step.title}
                  </div>
                  {step.subtitle && (
                    <div className="mt-0.5 text-[11px] text-ink-3">
                      {step.subtitle}
                    </div>
                  )}
                </button>
              ) : (
                <>
                  <div
                    className={`text-[13px] font-semibold tracking-tight ${
                      isActive || isCompleted ? "text-ink" : "text-ink-3"
                    }`}
                  >
                    {step.title}
                  </div>
                  {step.subtitle && (
                    <div className="mt-0.5 text-[11px] text-ink-3">
                      {step.subtitle}
                    </div>
                  )}
                </>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

interface StepBadgeProps {
  index: number;
  title: string;
  isCompleted: boolean;
  isActive: boolean;
  onClick?: () => void;
}

function StepBadge({
  index,
  title,
  isCompleted,
  isActive,
  onClick,
}: StepBadgeProps) {
  const outerClass = isActive
    ? "bg-surface-2 p-1 rounded-full"
    : "p-1 rounded-full";

  const innerClass = [
    "grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums motion-safe:transition-colors motion-safe:duration-250 motion-safe:ease-atelier",
    isCompleted || isActive
      ? "bg-accent text-accent-fg"
      : "bg-surface-2 text-ink-3",
  ].join(" ");

  const content = isCompleted ? (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="forma-spring-pop"
    >
      <path className="forma-check-draw" d="M20 6L9 17l-5-5" />
    </svg>
  ) : (
    index + 1
  );

  if (!onClick) {
    return (
      <span className={`inline-flex shrink-0 ${outerClass}`}>
        <span className={innerClass}>{content}</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`第 ${index + 1} 步：${title}`}
      aria-current={isActive ? "step" : undefined}
      className={`inline-flex shrink-0 forma-action cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${outerClass}`}
    >
      <span className={innerClass}>{content}</span>
    </button>
  );
}
