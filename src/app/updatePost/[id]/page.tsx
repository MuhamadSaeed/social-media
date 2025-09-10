"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";
import { toast } from "react-toastify";

const UpdatePostPage = () => {
  const router = useRouter();
  const params = useParams();
  const postId = params?.id;

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [oldImage, setOldImage] = useState<string | null>(null);
  const [fetching, setFetching] = useState(true); 
  const [loading, setLoading] = useState(false);  

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await fetch(`/api/posts/updatePost/${postId}`);
        const data = await res.json();

        setTitle(data.data.title || "");
        setBody(data.data.body || "");
        setOldImage(data.data.image || null);

      } catch (err: unknown) {
        console.error(err);
        toast.error("Cannot get post data, try to write the update please");
      } finally {
        setFetching(false);
      }
    };

    if (postId) fetchPost();
  }, [postId]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) return router.push("/");

    try {
      setLoading(true);

      const res = await fetch(`/api/posts/updatePost/${postId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, body }),
      });

      if (!res.ok) throw new Error("Failed to update post");

      // refresh post data
      const updated = await fetch(`/api/posts/updatePost/${postId}`);
      const updatedData = await updated.json();
      setTitle(updatedData.data.title || "");
      setBody(updatedData.data.body || "");
      setOldImage(updatedData.data.image || null);

      toast.success("Post updated");
      router.back();
    } catch {
      toast.error("Failed to update post");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="max-w-xl mx-auto mt-10 p-6 bg-white rounded-2xl shadow-md">
        <div className="h-10 bg-gray-200 rounded mb-4 animate-pulse"></div>
        <div className="h-36 bg-gray-200 rounded mb-4 animate-pulse"></div>
        <div className="h-64 bg-gray-200 rounded mb-4 animate-pulse"></div>
        <div className="h-12 bg-gray-200 rounded animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white rounded-2xl shadow-md">
      <h1 className="text-2xl font-bold mb-6">Update Post</h1>
      <form onSubmit={handleUpdate} className="space-y-4">
        <input type="text" placeholder="title" required value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full p-3 border rounded-lg"
        />
        <textarea placeholder="body" value={body} rows={5} required
          onChange={(e) => setBody(e.target.value)}
          className="w-full p-3 border rounded-lg"
        />
          {typeof oldImage === "string" && oldImage.trim() !== "" && (
            <div>
              <p className="text-sm text-gray-500">Current Image:</p>
              <div className="relative w-full h-64 mb-2">
                <Image
                  src={oldImage}
                  alt="Old Post"
                  fill
                  className="object-cover rounded-lg"
                  unoptimized
                />
              </div>
            </div>
          )}
        <button type="submit" disabled={loading}
          className="w-full bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-700 cursor-pointer disabled:opacity-50"
        >
          {loading ? "Updating..." : "Update Post"}
        </button>
      </form>
    </div>
  );
};

export default UpdatePostPage;
