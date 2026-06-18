"use client";

interface AvatarUser {
  id: string;
  first_name?: string | null;
  last_name?: string | null;
  avatar?: string | null;
}

interface AvatarGroupProps {
  users: AvatarUser[];
  max?: number;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "h-6 w-6 text-[10px]",
  md: "h-8 w-8 text-xs",
  lg: "h-10 w-10 text-sm",
};

const colors = [
  "bg-directus-purple",
  "bg-blue-500",
  "bg-green-500",
  "bg-amber-500",
  "bg-pink-500",
  "bg-cyan-500",
];

export function AvatarGroup({ users, max = 4, size = "md" }: AvatarGroupProps) {
  const visible = users.slice(0, max);
  const remaining = users.length - max;

  function getInitials(user: AvatarUser) {
    const first = user.first_name?.[0] || "";
    const last = user.last_name?.[0] || "";
    return (first + last).toUpperCase() || "?";
  }

  function getColor(index: number) {
    return colors[index % colors.length];
  }

  return (
    <div className="flex -space-x-2">
      {visible.map((user, idx) => (
        <div
          key={user.id}
          className={`inline-flex items-center justify-center rounded-full border-2 border-white font-medium text-white dark:border-gray-800 ${sizeClasses[size]} ${getColor(idx)}`}
          title={`${user.first_name || ""} ${user.last_name || ""}`.trim()}
        >
          {getInitials(user)}
        </div>
      ))}
      {remaining > 0 && (
        <div
          className={`inline-flex items-center justify-center rounded-full border-2 border-white bg-gray-200 font-medium text-gray-600 dark:border-gray-800 dark:bg-gray-600 dark:text-gray-300 ${sizeClasses[size]}`}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}
