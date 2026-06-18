import { type LucideIcon } from "lucide-react";
import Link from "next/link";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyState({ icon: Icon, title, description, actionLabel, actionHref }: EmptyStateProps) {
  return (
    <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
      <Icon size={40} className="mx-auto text-gray-300 dark:text-gray-600" />
      <p className="mt-3 text-gray-600 dark:text-gray-400">{title}</p>
      {description && (
        <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">{description}</p>
      )}
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-4 inline-flex items-center rounded-lg bg-directus-purple px-4 py-2 text-sm font-medium text-white hover:bg-directus-purple-dark"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
