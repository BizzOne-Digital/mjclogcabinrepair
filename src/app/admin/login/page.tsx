import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="texture-dark flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl">
        <p className="font-serif text-2xl font-bold">
          <span className="text-hemi">MJC</span> Admin
        </p>
        <p className="mt-1 mb-6 text-sm text-zinc-600">Sign in to manage the website.</p>
        <LoginForm />
        <Link href="/" className="mt-6 block text-center text-sm text-zinc-500 hover:text-hemi">
          Back to website
        </Link>
      </div>
    </div>
  );
}
