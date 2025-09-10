"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {Post} from "@/types"
import Link from "next/link";
import { handleAddComment } from "@/app/utils/handleAddComment";
import { toast } from "react-toastify";

async function getPost(post: string): Promise<Post | null> {
  try {
    const res = await fetch(`https://tarmeezacademy.com/api/v1/posts/${post}`, {
      cache: "no-store",
    });

    if (!res.ok) {
      toast.error("Failed to fetch the post`");
      return null;
    }

    const data = await res.json();
    return data.data;
  } catch (error) {
    toast.error("Error while fetching the post");
    console.error(error);
    return null;
  }
}
// params is now a promise
interface PostPageProps {
  params: Promise<{ post: string }>;
}
export default function PostPage({ params }: PostPageProps) {
  const { post: postId } = React.use(params);

  const [post, setPost] = useState<Post | null>(null);
  const [comment, setComment] = useState("");
  const [sendingComment, setSendingComment] = useState<{ [key: number]: boolean }>({}); // consistent with home

  useEffect(() => {
    getPost(postId).then((data) => setPost(data));
  }, [postId]);

  if (!post) { 
     return  (
      <div className="fixed inset-0 flex justify-center h-full items-center bg-black/50 z-50">
        <div className="w-12 h-12 border-4 border-gray-800 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto mt-6 bg-white shadow-md rounded-2xl">
      {/* auther info */}
        <Link href={`/profile/${post.author.id}`} className="w-fit block">
          <div className="flex items-center gap-3 p-4 ">
              <div className="w-[40px] h-[40px] overflow-hidden rounded-full cursor-pointer">
                <Image
                  src={
                    typeof post.author.profile_image === "string" &&
                    post.author.profile_image?.trim() !== ""
                      ? post.author.profile_image
                      : "/assets/profile/d.jpg"
                  }
                  alt="profile pic"
                  width={40}
                  height={40}
                  className="object-cover w-full h-full"
                  onError={(e: unknown) => {
                    if (e instanceof Event && e.target instanceof HTMLImageElement) {
                      e.target.src = "/assets/profile/d.jpg"; // default image if broken
                    }
                  }}
                  unoptimized
                />
              </div>
              <div>
                <h2 className="text-sm font-semibold">{post.author.username}</h2>
                <p className="text-xs text-gray-500">{post.created_at}</p>
             </div>
          </div>
        </Link>

      {/* post image */}
      {post.image && (
          <div className="w-full flex justify-center">
            <div className="w-full max-w-[640px] max-h-[500px] mx-auto overflow-hidden">
              {typeof post.image === "string" && post.image.trim() !== "" && (
                <Image
                  src={post.image}
                  alt="Post pic"
                  width={640}
                  height={400}
                  className="w-full h-auto object-cover"
                  onError={(e: unknown) => {
                    if (e instanceof Event && e.target instanceof HTMLImageElement) {
                      e.target.style.display = "none"; 
                    }
                  }}
                  unoptimized
                />
              )}
            </div>
          </div>
          )}
          <div className="p-4"> 
            <h3 className="text-lg font-semibold mb-1">{post.title}</h3>
            <p className="text-gray-700 text-sm">{post.body}</p>
          </div>

      {/* comments */}
      <div className="border-t border-gray-200 mt-4 pt-4 p-4">
        <h4 className="font-semibold mb-3 text-gray-700"> {post.comments_count} Comments </h4>
        {post.comments.length > 0 ? (
          <div className="space-y-4 mb-4">
            {post.comments.map((comment) => (
              <div key={comment.id} className="flex items-center gap-3">
                <Image
                  src={
                    typeof comment.author.profile_image === "string" &&
                    comment.author.profile_image?.toString().trim() !== ""
                    ? (comment.author.profile_image) : "/assets/profile/d.jpg"
                  }
                  alt="author comment pic"
                  width={32}
                  height={32}
                  className="rounded-full"
                />
                <div className="bg-gray-100 rounded-xl p-3  break-words w-[85%]">
                  <p className="text-sm font-semibold"> {comment.author.username}</p>
                  <p className="text-sm text-gray-700 ">{comment.body}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm mb-4">no comments</p>
        )}

        {/* add a comment */}
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            handleAddComment(
              Number(postId),
              comment,
              localStorage.getItem("token"),
              () => setComment(""), 
              setSendingComment,
              undefined,
              setPost 
            );
          }}
        >
          <input
            type="text" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Add A Comment..."
            className="flex-1 border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring focus:ring-blue-300"
          />
          <button
            type="submit" disabled={sendingComment[Number(postId)]}  // if loading true, disable the btn
            className="bg-blue-500 text-white px-4 py-2 cursor-pointer hover:bg-blue-600 rounded-xl text-sm disabled:opacity-50"
          >
            {sendingComment[Number(postId)] ? "sending..." : "send"}
          </button>
        </form>
      </div>
    </div>
  );
}
