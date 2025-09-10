"use client";

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-center px-4">
      <h1 className="text-6xl font-bold text-gray-800">404</h1>
      <p className="mt-4 text-lg text-gray-600">The page you are looking for does not exist.</p>

      <Link href="/"
        className="mt-6 px-6 py-3 bg-gray-800 text-white rounded-lg shadow hover:bg-gray-900"
      >
        Back to Home
      </Link>
    </div>
  );
}
