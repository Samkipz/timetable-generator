import { forwardRef, InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, Props>(function Input(
  { className, ...props },
  ref
) {
  return (
    <input
      ref={ref}
      className={[
        "h-9 w-full rounded-md border px-3 text-sm outline-none ring-0 transition-colors focus:border-black dark:focus:border-white",
        "bg-white text-black dark:bg-zinc-900 dark:text-white",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
});
