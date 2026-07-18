"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        setError("Invalid email or password");
        setLoading(false);
      } else {
        router.push("/admin/dashboard");
        router.refresh();
      }
    } catch (err) {
      setError("An unexpected error occurred");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-black flex items-center justify-center p-6 text-white select-none relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-gold/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md z-10">
        <div className="text-center mb-10">
          <h1 className="font-editorial text-4xl uppercase tracking-widest leading-none mb-2">
            Admin Access
          </h1>
          <p className="text-zinc-500 text-sm tracking-widest uppercase">
            Dune Creative CMS
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-zinc-900/50 backdrop-blur-md border border-white/10 p-8 flex flex-col gap-6"
        >
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 text-sm text-center">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label
              htmlFor="email"
              className="text-xs font-semibold tracking-widest text-zinc-400 uppercase"
            >
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              className="w-full bg-transparent border-b border-white/20 pb-3 text-white focus:outline-none focus:border-gold transition-colors font-sans placeholder:text-zinc-700"
              placeholder="admin@dunecreative.in"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="password"
              className="text-xs font-semibold tracking-widest text-zinc-400 uppercase"
            >
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              required
              className="w-full bg-transparent border-b border-white/20 pb-3 text-white focus:outline-none focus:border-gold transition-colors font-sans placeholder:text-zinc-700"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full font-editorial text-xl tracking-widest text-black uppercase bg-white py-4 hover:bg-gold transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Authenticating..." : "Sign In"}
          </button>
        </form>
      </div>
    </main>
  );
}
