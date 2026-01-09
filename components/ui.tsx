import clsx from "clsx";

export function Button(props: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary"|"ghost" }) {
  const { variant="primary", className, ...rest } = props;
  return (
    <button
      className={clsx(
        "px-3 py-2 rounded-lg text-sm transition border",
    variant === "primary"
      ? "bg-zinc-900 text-white border-zinc-900 hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100"
      : "bg-transparent border-transparent hover:bg-zinc-100 dark:hover:bg-zinc-900",
        className
      )}
      {...rest}
    />
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { className, ...rest } = props;
  return (
    <input
      className={clsx(
        "w-full px-3 py-2 rounded-lg border bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 outline-none focus:ring-2 focus:ring-zinc-300 dark:focus:ring-zinc-700",
        className
      )}
      {...rest}
    />
  );
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx("rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/60 shadow-sm", className)}>
      {children}
    </div>
  );
}
