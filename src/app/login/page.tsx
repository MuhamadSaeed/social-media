"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    if (token && user) {
      router.push("/");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("username", username);
      formData.append("password", password);

      const res = await fetch("api/login", {
        method: "POST",
        body: formData,
      });

      const responseData = await res.json();

      if (!res.ok) {
        if (responseData.errors) {
          const firstKey = Object.keys(responseData.errors)[0];
          setError(responseData.errors[firstKey][0]);
        } else if (responseData.message) {
          setError(responseData.message);
        } else {
          setError("Failed to login");
        }
        console.log(responseData);
        return;
      }

      // success
      localStorage.setItem("token", responseData.token);
      localStorage.setItem("user", JSON.stringify(responseData.user));
      window.location.href = "/";
    } catch (err) {
      // console.error("Login error:", err);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow-md rounded-2xl space-y-6">
      <h1 className="text-2xl font-semibold text-center text-gray-800">Login</h1>

      <form onSubmit={handleSubmit} className="space-y-2">
        <div>
          <label className="block text-gray-700 text-sm mb-1">Username</label>
          <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required
            className="w-full border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-sm mb-1">Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
            className="w-full border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button type="submit" disabled={loading}
          className="w-full bg-blue-500 text-white px-4 py-2 cursor-pointer rounded-xl hover:bg-blue-600 transition disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="text-red-500 text-sm">{error}</p>
      </form>
    </div>
  );
}
