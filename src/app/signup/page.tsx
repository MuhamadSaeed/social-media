"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";

import { useRouter } from "next/navigation"; 
import { toast } from "react-toastify";

export default function Signup() {
  const router = useRouter();  
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPhoto(e.target.files[0]);
      setPreview(URL.createObjectURL(e.target.files[0]));
    }
  };
  
  useEffect(() => {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");
  if (token && user) {
    router.push("/") 
  }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("username", username);
      formData.append("email", email);
      formData.append("password", password);
      if (photo) {
        formData.append("profile_image", photo);
      }

    const res = await fetch("api/resgister", {
      method: "POST",
      body: formData,
    });

    const responseData = await res.json();

    if (!res.ok) {
      if (responseData.errors) {
        // get the keys("email", 'password')
        const firstKey = Object.keys(responseData.errors)[0];
        // just set the error to the first key and the first error in this key
        setError(responseData.errors[firstKey][0]); 
      } else if (responseData.message) {
        setError(responseData.message);
      } else if (responseData.error) {
        setError(responseData.error); 
      }
      console.log(responseData);
      return;
    }

    // success
    localStorage.setItem("token", responseData.token);
    localStorage.setItem("user", JSON.stringify(responseData.user));
    window.location.href= "/";
    } catch (err) {
      // console.error("Signup error:", err);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-3 p-6 bg-white shadow-md rounded-2xl space-y-6">
      <h1 className="text-2xl font-semibold text-center text-gray-800">Sign Up</h1>
      <form onSubmit={handleSubmit} className="space-y-2">
        {/* pic preview */}
        <div className="flex justify-center">
          {preview ? (
          <div className="w-[80px] h-[80px] rounded-full overflow-hidden">
            <Image src={preview} alt="profile pic" width={80} height={80} className="object-cover w-full h-full"/>
          </div>
          ) : (
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center text-gray-500"> Photo </div>
          )}
        </div>

        {/* pic input */}
        <div>
          <label className="block text-gray-700 text-sm mb-1">profile photo</label>
          <input type="file" accept="image/*" onChange={handlePhotoChange}
            className="w-full text-sm text-gray-700 border border-gray-300 rounded-xl px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-sm mb-1">name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
            className="w-full border border-gray-300 rounded-xl px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-sm mb-1">username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full border border-gray-300 rounded-xl px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-gray-700 text-sm mb-1">mail</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
            className="w-full border border-gray-300 rounded-xl px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-sm mb-1">password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
            className="w-full border border-gray-300 rounded-xl px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button type="submit" disabled={loading}
          className="w-full bg-blue-500 text-white px-4 py-1 rounded-xl cursor-pointer hover:bg-blue-600 transition disabled:opacity-50"
        >
          {loading ? "Signing up..." : "Sign Up"}
        </button>

        <p className="text-red-500 text-sm">{error}</p>
      </form>
    </div>
  );
}
