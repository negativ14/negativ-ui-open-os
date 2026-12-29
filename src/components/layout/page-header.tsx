import type { ReactNode } from "react";

interface PageHeaderProps {
  title: ReactNode;
  description?: string;
  /** Optional row below the title (filters, search…). */
  children?: ReactNode;
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-medium">{title}</h1>
        {description && <p className="max-w-2xl text-lg text-muted-foreground">{description}</p>}
      </div>
      {children}
    </header>
  );
}
