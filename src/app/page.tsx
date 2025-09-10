"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Post } from "@/types";
import { handleAddComment } from "./utils/handleAddComment";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true); 
  // contains the current text of the comment that being typed for each post
  const [commentText, setCommentText] = useState<{ [key: number]: string }>({}); 
  // checks the the comment if being send to every post
  const [sendingComment, setSendingComment] = useState<{ [key: number]: boolean }>({});
  const router = useRouter();

  const getPosts = async (pageNum: number) => {
    try {
      setLoading(true);
      const res = await fetch(`https://tarmeezacademy.com/api/v1/posts?limit=10&page=${pageNum}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        // console.error(`error.. status: ${res.status}`);
        toast.error("cant get the posts, please try again")
        setLoading(false);
        setInitialLoading(false);
        return;
      }

      const data = await res.json();
      // prev is the old posts, data.data is the new data(cuz the api already has data obj in it) 
      setPosts((prev) => [...prev, ...data.data]);

      // pageNum is the right now page number, so if the pagenum < last page it will return true, elde if will return false
      setHasMore(pageNum < data.meta.last_page);

      setInitialLoading(false);

      setLoading(false);

    } catch {
      // console.error("cant get the posts: ", error);
      toast.error("somthing went wrong")
      setLoading(false);
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    getPosts(page);
  }, [page]);

  // get posts on scrool => infinit scroll
  useEffect(() => {
    const handleScroll = () => {
      /* 
        document.documentElement is the whole <html>
        scroll top is the scrooling top ;)
        the scroll hight is the whole height of the page even if it is not appeared
        client hight is the height of the screen 
      */
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      /*
        scrollTop + clientHeight is the scroll that the user scrooled at untill now
        scroll hieght * 0.8 is is the 80% of the whole screen hight
        so if the user scroled more than 80% or equall => setPage(prev + 1)  
        // !loading => make sure that there is no request for posts 
        // has more => make sure that there is still posts
      */ 
      if (scrollTop + clientHeight >= scrollHeight * 0.8 && !loading && hasMore) {
        setPage((prev) => prev + 1);
      }
    };

    window.addEventListener("scroll", handleScroll);
    // clean the listener
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loading, hasMore]);


  return (
    <div className="max-w-2xl mx-auto space-y-6 p-4">
      {/* if loading at the first time, show the sppiner */}
      {initialLoading && (
        <div className="fixed inset-0 flex justify-center h-full items-center bg-black/50 z-50">
          <div className="w-12 h-12 border-4 border-gray-800 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
      {/* on click on the whats on you mind input, if loged in go to the create, esle => ruteurn */}
      <div className="bg-white shadow-md rounded-xl p-4 flex items-center gap-3">
        <Image src="/assets/profile/d.jpg" width={40} height={40} alt="your profile" className="rounded-full"/>
        <div
          onClick={() => {
            const token = localStorage.getItem("token");
            if (!token) {
              toast.error("Please login");
              return;
            }
            router.push("/createPost")
          }}
          className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-gray-500 hover:bg-gray-100 transition cursor-pointer"
        >
          What is on your mind?
        </div>
      </div>

      {/* normally */}
      {posts.map((post, index) => (
        <div key={`${post.id} - ${index}`} className="bg-white shadow-md rounded-sm overflow-hidden hover:shadow-lg transition">
          {/* author info */}
          <Link href={`/profile/${post.author.id}`} className="block w-fit">
            <div className="flex items-center gap-3 p-4">
                <div className="w-[40px] h-[40px] overflow-hidden rounded-full cursor-pointer">
                  <Image
                    // check if image = str, and is not empty => put the image, else => put the default 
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
          {/* if the image != "" empty str => show it, on error => dont show any */}
          <Link href={`/posts/${post.id}`}>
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
                    // dont optimise the image
                    unoptimized
                  />
                )}
              </div>
            </div>
            <div className="p-4">
              <h3 className="text-lg font-semibold mb-1">{post.title}</h3>
              <p className="text-gray-700 text-sm">{post.body}</p>
            </div>
          </Link>
          <div className="border-t border-gray-200"></div>
          <div className="p-4 space-y-4">
            <p className="text-xs text-gray-400">{post.comments_count} comments</p>
            {/* input for adding comment */}
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                placeholder="Add a comment..."
                className="flex-1 border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring focus:ring-blue-300"
                // commentText[post.id] is the comment of this post id
                value={commentText[post.id] || ""} 
                // comment text is an obj, it has comments for posts, so when we add a comment for a post, we should get the prev comments
                onChange={(e) =>
                  setCommentText((prev) => ({ ...prev, [post.id]: e.target.value }))
                }
              />
              <button
                disabled={sendingComment[post.id]} // disable while sending so he cant send again
                className="bg-blue-500 text-white px-4 py-2 cursor-pointer hover:bg-blue-700 rounded-xl text-sm disabled:opacity-50"
                onClick={() =>
                  handleAddComment(
                    post.id,
                    commentText[post.id], // the text that the user comment on this post
                    localStorage.getItem("token"),
                    setCommentText, // we sent it cuz we will need it when we make the text of the comment empty
                    // we sent it cuz when the suer click send the comment, we should make the setsending true, so he cant send again, then after the server ans => make it false
                    setSendingComment, 
                    // we will need it when the comment add but we neeed to refresh the post and the comments so the new comment appears
                    setPosts 
                  )
                }
              >
                {sendingComment[post.id] ? "sending..." : "send"}
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* if posts finshed */}
      {!hasMore && <p className="text-center text-gray-500">no more posts found</p>}
    </div>
  );
}
