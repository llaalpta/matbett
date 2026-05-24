import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Button } from "./button";
import { operationalTextClassNames } from "./typography";

type OperationalSectionProps = {
  title: string;
  description?: string;
  href?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function OperationalSection({
  title,
  description,
  href,
  action,
  children,
  className,
}: OperationalSectionProps) {
  const resolvedAction =
    action ??
    (href ? (
      <Link href={href}>
        <Button variant="outline" size="sm">
          Abrir
        </Button>
      </Link>
    ) : null);

  return (
    <section className={cn("space-y-3", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className={operationalTextClassNames.sectionTitle}>{title}</h2>
          {description ? (
            <p className={operationalTextClassNames.sectionDescription}>
              {description}
            </p>
          ) : null}
        </div>
        {resolvedAction}
      </div>
      {children}
    </section>
  );
}

export function OperationalList({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border-border/70 overflow-hidden rounded-md border",
        className
      )}
    >
      <div className="divide-y">{children}</div>
    </div>
  );
}

export function OperationalListItem({
  href,
  children,
  trailing,
  className,
}: {
  href?: string;
  children: ReactNode;
  trailing?: ReactNode;
  className?: string;
}) {
  const content = (
    <>
      <div className="min-w-0">{children}</div>
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </>
  );
  const itemClassName = cn(
    "grid grid-cols-[minmax(0,1fr)_max-content] items-center gap-3 px-3 py-2 text-sm",
    href && "hover:bg-muted/40 transition-colors",
    className
  );

  if (!href) {
    return <div className={itemClassName}>{content}</div>;
  }

  return (
    <Link href={href} className={itemClassName}>
      {content}
    </Link>
  );
}
