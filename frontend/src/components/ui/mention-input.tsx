"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface MentionUser {
  id: string;
  name: string;
  avatar?: string;
}

interface MentionInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  users: MentionUser[];
  rows?: number;
}

export function MentionInput({
  value,
  onChange,
  placeholder = "Digite @ para mencionar...",
  users,
  rows = 3,
}: MentionInputProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [cursorPos, setCursorPos] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()),
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      const pos = e.target.selectionStart;
      onChange(newValue);
      setCursorPos(pos);

      const textBefore = newValue.slice(0, pos);
      const match = textBefore.match(/@(\w*)$/);
      if (match) {
        setSearch(match[1]);
        setShowSuggestions(true);
        setSelectedIndex(0);
      } else {
        setShowSuggestions(false);
      }
    },
    [onChange],
  );

  function insertMention(user: MentionUser) {
    const textBefore = value.slice(0, cursorPos);
    const textAfter = value.slice(cursorPos);
    const mentionStart = textBefore.lastIndexOf("@");
    const newValue = textBefore.slice(0, mentionStart) + `@${user.name} ` + textAfter;
    onChange(newValue);
    setShowSuggestions(false);
    textareaRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!showSuggestions) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      e.preventDefault();
      insertMention(filtered[selectedIndex]);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  }

  useEffect(() => {
    function handleClickOutside() {
      setShowSuggestions(false);
    }
    if (showSuggestions) {
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }
  }, [showSuggestions]);

  return (
    <div className="relative">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={rows}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
      />

      {showSuggestions && filtered.length > 0 && (
        <div className="absolute left-0 z-50 mt-1 w-56 rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800">
          {filtered.slice(0, 5).map((user, idx) => (
            <button
              key={user.id}
              type="button"
              onClick={() => insertMention(user)}
              className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm ${
                idx === selectedIndex
                  ? "bg-directus-purple/5 text-directus-purple"
                  : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
              }`}
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 text-[10px] font-medium dark:bg-gray-600">
                {user.avatar ? (
                  <img src={user.avatar} alt="" className="h-6 w-6 rounded-full object-cover" />
                ) : (
                  user.name[0]
                )}
              </div>
              {user.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
