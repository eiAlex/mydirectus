"use client";

import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="text-center max-w-md px-6">
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-directus-purple text-2xl font-bold text-white">
            D
          </div>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Algo deu errado
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Ocorreu um erro inesperado. Tente novamente ou volte à página inicial.
        </p>
        <div className="mt-6 flex flex-col items-center gap-3">
          <button
            onClick={reset}
            className="inline-flex items-center rounded-lg bg-directus-purple px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-directus-purple-dark"
          >
            Tentar novamente
          </button>
          <Link
            href="/dashboard"
            className="text-sm font-medium text-directus-purple hover:underline dark:text-directus-purple-light"
          >
            Voltar ao início
          </Link>
        </div>
        <details className="mt-8 text-left">
          <summary className="cursor-pointer text-xs text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors">
            Detalhes do erro
          </summary>
          <pre className="mt-2 overflow-auto rounded-lg bg-gray-100 dark:bg-gray-800 p-3 text-xs text-gray-700 dark:text-gray-300 max-h-40">
            {error.message}
            {error.digest && `\nDigest: ${error.digest}`}
          </pre>
        </details>
      </div>
    </div>
  );
}
