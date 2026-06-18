import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-directus-purple text-2xl font-bold text-white">
            D
          </div>
        </div>
        <h1 className="text-6xl font-bold text-gray-900 dark:text-gray-100">404</h1>
        <p className="mt-2 text-lg text-gray-500 dark:text-gray-300">Página não encontrada</p>
        <p className="mt-1 text-sm text-gray-400 dark:text-gray-400">
          O recurso que você procura não existe ou foi movido.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex items-center rounded-lg bg-directus-purple px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-directus-purple-dark"
        >
          Voltar ao Dashboard
        </Link>
      </div>
    </div>
  );
}
