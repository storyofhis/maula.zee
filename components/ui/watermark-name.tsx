export function WatermarkName() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 bottom-10 z-0 flex justify-center items-end overflow-hidden pointer-events-none select-none"
    >
      <span
        className="font-sans font-extrabold tracking-tighter whitespace-nowrap leading-none
          text-[clamp(3.5rem,11vw,10rem)]
          bg-clip-text text-transparent
          bg-gradient-to-b from-ink-primary/[0.14] via-ink-primary/[0.05] to-transparent
          dark:from-ink-inverse/[0.16] dark:via-ink-inverse/[0.06] dark:to-transparent"
      >
        Maula Izza Azizi
      </span>
    </div>
  );
}
