import { DATABASE_FETCH_ERROR_MESSAGE } from "@/lib/db/safe-query";
import { cn } from "@/lib/utils";

type DatabaseFetchNoticeProps = {
  className?: string;
};

export function DatabaseFetchNotice({ className }: DatabaseFetchNoticeProps) {
  return (
    <p
      role="status"
      className={cn(
        "rounded-full px-5 py-2.5 border border-outline-variant bg-surface-low px-4 py-3 text-center font-display text-[0.86rem] uppercase tracking-[0.1em] text-on-surface-variant",
        className,
      )}
    >
      {DATABASE_FETCH_ERROR_MESSAGE}
    </p>
  );
}
