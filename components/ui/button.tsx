import { ButtonHTMLAttributes } from "react";

type Variant = "default" | "secondary" | "destructive";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export function Button({ className, variant = "default", ...props }: Props) {
  const styles: Record<Variant, string> = {
    default:
      "bg-black text-white hover:bg-black/85 dark:bg-white dark:text-black dark:hover:bg-white/80",
    secondary:
      "bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20",
    destructive: "bg-red-600 text-white hover:bg-red-700",
  };
  return (
    <button
      className={[
        "inline-flex h-9 items-center justify-center rounded-md px-4 text-sm transition-colors focus:outline-none",
        styles[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}
