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
        "rounded-none border border-outline-variant bg-surface-low px-4 py-3 text-center font-mono text-[0.68rem] uppercase tracking-[0.1em] text-on-surface-variant",
        className,
      )}
    >
      {DATABASE_FETCH_ERROR_MESSAGE}
    </p>
  );
}
