"use client";

import { MessageSquare, Send } from "lucide-react";
import { useEffect, useState } from "react";

interface Comment {
  id: number;
  comment: string;
  timestamp: string;
  user: {
    first_name: string | null;
    last_name: string | null;
    email: string | null;
  } | null;
}

export function CommentSection({
  collection,
  item,
}: {
  collection: string;
  item: string;
}) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [collection, item]);

  async function fetchComments() {
    try {
      const res = await fetch(
        `/api/comments?collection=${collection}&item=${item}`,
      );
      if (res.ok) setComments(await res.json());
    } catch {
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collection, item, comment: newComment }),
      });
      if (res.ok) {
        setNewComment("");
        fetchComments();
      }
    } catch {
    } finally {
      setSubmitting(false);
    }
  }

  function formatTime(timestamp: string) {
    return new Date(timestamp).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getUserName(user: Comment["user"]) {
    if (!user) return "Sistema";
    if (user.first_name) return `${user.first_name} ${user.last_name || ""}`.trim();
    return user.email || "Desconhecido";
  }

  return (
    <div>
      <h3 className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
        <MessageSquare size={14} />
        Comentários
        {comments.length > 0 && (
          <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500 dark:bg-gray-700 dark:text-gray-400">
            {comments.length}
          </span>
        )}
      </h3>

      {/* Comment input */}
      <form onSubmit={handleSubmit} className="mb-4 flex gap-2">
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Adicionar comentário..."
          className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:placeholder-gray-500"
        />
        <button
          type="submit"
          disabled={submitting || !newComment.trim()}
          className="flex items-center gap-1 rounded-lg bg-directus-purple px-3 py-1.5 text-xs font-medium text-white hover:bg-directus-purple-dark disabled:opacity-50"
        >
          <Send size={12} />
        </button>
      </form>

      {/* Comments list */}
      {loading ? (
        <p className="text-xs text-gray-400">Carregando...</p>
      ) : comments.length > 0 ? (
        <div className="space-y-2">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-700/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  {getUserName(comment.user)}
                </span>
                <span className="text-xs text-gray-400">
                  {formatTime(comment.timestamp)}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-gray-600 dark:text-gray-300">{comment.comment}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-xs text-gray-400">
          Nenhum comentário ainda
        </p>
      )}
    </div>
  );
}
