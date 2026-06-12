"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";

type AppMainScrollAreaProps = {
  children: ReactNode;
};

export function AppMainScrollArea({ children }: AppMainScrollAreaProps) {
  const pathname = usePathname();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, left: 0 });
  }, [pathname]);

  return (
    <div ref={scrollRef} className="h-full overflow-y-auto overscroll-contain">
      {children}
    </div>
  );
}
