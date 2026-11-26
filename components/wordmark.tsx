export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      <span className="font-display text-[1.7rem] font-semibold leading-none tracking-[-0.03em]">
        Ankari
      </span>
      <span className="mb-[0.18em] text-[0.55rem] font-semibold uppercase leading-none tracking-[0.32em] text-clay">
        Food
      </span>
    </span>
  );
}
