"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

const CreatePostPage = () => {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null); 
  const router = useRouter();

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (!savedToken) {
      toast.error("Please login first");
      router.push("/"); 
    } else {
      setToken(savedToken);
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return; // safety check

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("body", body); 
      if (title) formData.append("title", title);
      if (image) formData.append("image", image);

      const res = await fetch("/api/posts/createPost", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      // const data = await res.json();

      if (!res.ok) {
        throw new Error("Failed to create the post");
      }

      toast.success("Post created");
      router.back();
    } catch {
      // alert(error.message || "Error happened while creating, try it later, please!");
      toast.error("Error happened while creating");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white rounded-2xl shadow-md">
      <h1 className="text-2xl font-bold mb-6">Create A Post</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)}
          className="w-full p-3 border rounded-lg focus:outline-none focus:ring focus:ring-blue-400"
        />
        <textarea
          placeholder="Body" value={body} onChange={(e) => setBody(e.target.value)} required rows={5}
          className="w-full p-3 border rounded-lg focus:outline-none focus:ring focus:ring-blue-400"
        />
        <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)}
          className="w-full p-2 border rounded-lg"
        />
        {image && (
          <div className="mt-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={URL.createObjectURL(image)} alt="Preview" className="w-full h-auto  object-cover"/>
          </div>
        )}
        <button type="submit" disabled={loading}
          className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold cursor-pointer hover:bg-blue-600 disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create"}
        </button>
      </form>
    </div>
  );
};

export default CreatePostPage;
