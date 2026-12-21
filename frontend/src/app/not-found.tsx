
import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50 px-4 text-center">
      <h1 className="text-4xl font-bold text-gray-900">
        Page not found
      </h1>

      <p className="text-gray-600">
        Sorry, the page you are looking for does not exist.
      </p>

      <Link
        href="/dashboard"
        className="rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
      >
        Go to dashboard
      </Link>
    </main>
  );
}
