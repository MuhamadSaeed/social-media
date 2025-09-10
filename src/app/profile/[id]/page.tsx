"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Post, User } from "@/types";
import { handleAddComment } from "@/app/utils/handleAddComment";
import { handleDelete } from "@/app/utils/handleDelete";
import { toast } from "react-toastify";
export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  // const [commentInputs, setCommentInputs] = useState<{ [key: number]: string }>({});   
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({}); 
  const [sending, setSending] = useState<Record<number, boolean>>({});
  const router = useRouter();
  const params = useParams();

  // fetch user and posts
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/");
      return;
    }

    let parsedUser: unknown;
    try {
      parsedUser = JSON.parse(storedUser);
      if (typeof parsedUser !== "object" || parsedUser === null) {
        throw new Error("Invalid user data");
      }
    } catch {
      router.push("/");
      return;
    }

    const myId = Number((parsedUser as { id?: number }).id);

    // if there is params id => ok put it, else if => put my id 
    const profileId = params.id ? Number(params.id) : myId;

    if (!profileId) {
      router.push("/");
      return;
    }

    const fetchData = async () => {
      try {
        //get the user profile details(me or anyone else)
        const userRes = await fetch(`https://tarmeezacademy.com/api/v1/users/${profileId}`);
        const userData = await userRes.json();
        // console.log(userData.data);
        setUser(userData.data);

        // get posts of the user id 
        const postsRes = await fetch(`https://tarmeezacademy.com/api/v1/users/${profileId}/posts?limit=50`);
        const postsData = await postsRes.json();

        // fetch post details one by one (to get comments, cuz we should get one by one)
        const detailedPosts: Post[] = []; 
        for (const p of postsData.data) { 
          // p.id is the id of every post for that user(cuz we fetched only the posts of that user or me)
          const res = await fetch(`https://tarmeezacademy.com/api/v1/posts/${p.id}`);
          const fullData = await res.json();
          detailedPosts.push(fullData.data);
        }
        // now have the posts with comments;)
        setPosts(detailedPosts);
      } catch {
        toast.error("failed to open this profile")
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [params.id, router]);


  if (loading) return  (
    <div className="fixed inset-0 flex justify-center h-full items-center bg-black/50 z-50">
      <div className="w-12 h-12 border-4 border-gray-800 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!user) return null;
  
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

  // check if this page id is mine, if yes then we should open my profile, if no, open the user id profile
  const isMyProfile = storedUser?.id === user.id;

  // use the safeString function to make sure that it is string and not empty
  const safeString = (value: unknown): string => typeof value === "string" ? value.trim() : "";
  const userImageSrc = safeString(user?.profile_image) || "/assets/profile/d.jpg";

  return (
    <div className="max-w-2xl mx-auto space-y-6 p-4">
      {/* user info */}
      <div className="bg-white relative shadow-md rounded-2xl p-6 flex items-center gap-4">
        <Image
          src={userImageSrc}
          alt="profile pic"
          width={60}
          height={60}
          className="rounded-full"
          onError={(e: unknown) => {
            if (e instanceof Event && e.target instanceof HTMLImageElement) {
              e.target.src = "/assets/profile/d.jpg";
            }
          }}
          unoptimized
        />
        <div>
          <h2 className="text-lg font-bold">{user.username}</h2>
          <p className="text-sm text-gray-500">
            {user.email.length > 20 ? ( <span className="sm:hidden">{user.email.slice(0, 20)}...</span> ) : null}
            <span className="hidden sm:inline">{user.email}</span>
          </p>
        </div>
      </div>

      {/* check if it is my profile, if it is then make a btn to add posts */}
      {isMyProfile && (
        <div className="flex justify-end">
          <Link href="/createPost"
            className="px-4 py-2 bg-gray-800 text-white rounded-lg shadow hover:bg-gray-900 cursor-pointer"
          > Add post </Link>
        </div>
      )}

      {/* posts */}
      <div>
        <h3 className="text-xl font-semibold mb-4"> {posts.length === 0 ? "" : `Posts by ${user.username}`} </h3>
        {posts.length === 0 ? ( <> <p>there is no posts for this user </p> </> )
        : (
          posts.map((post) => {
            const postImage = safeString(post.image) || null;
            return (
              <div key={post.id} className="max-w-2xl mx-auto mt-6 py-4 bg-white shadow-md rounded-2xl" >
                <div className="flex justify-between items-center">
                  {/* post(prof image, created at, user name) */}
                  <div className="flex items-center gap-3 p-2">
                    <div className="w-[40px] h-[40px] relative overflow-hidden rounded-full">
                      <Image
                        src={
                          typeof post.author.profile_image === "string" &&
                          post.author.profile_image?.trim() !== ""
                            ? post.author.profile_image
                            : "/assets/profile/d.jpg"
                        }
                        alt="profile pic"
                        fill
                        className="object-cover rounded-full"
                        onError={(e: unknown) => {
                          if (e instanceof Event && e.target instanceof HTMLImageElement) {
                            e.target.src = "/assets/profile/d.jpg";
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

                  {/* if thats my profile, add the delete btn and the edit on every post */}
                  {isMyProfile && (
                    <div className="flex gap-2 mr-3">
                      <button 
                        onClick={() => handleDelete(post.id, localStorage.getItem("token"), setPosts)}
                        className="px-2 py-1 text-xs sm:px-3 sm:py-1 cursor-pointer sm:text-sm bg-red-700 text-white rounded-lg hover:bg-red-500"
                      > Delete </button>
                      <Link href={`/updatePost/${post.id}`}
                        className="px-2 py-1 text-xs sm:px-3 sm:py-1 sm:text-sm bg-gray-700 text-white rounded-lg hover:bg-gray-500"
                      > Update </Link>
                    </div>
                  )}
                </div>

                {/* post image */}
                {postImage && (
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
                )}

                {/* title and body */}
                <div className="p-4">
                  {post.title && ( <h3 className="text-lg font-semibold mb-1"> {post.title} </h3> )}
                  <p className="text-gray-700 text-xs sm:text-sm">{post.body}</p>
                </div>

                {/* comments */}
                <div className="border-t border-gray-200 mt-4 pt-4 p-4">
                  <h4 className="font-semibold mb-3 text-gray-700"> {post.comments_count} Comments</h4>
                  {post.comments?.length > 0 ? (
                    <div className="space-y-4 mb-4">
                      {post.comments.map((c) => (
                        <div key={c.id} className="flex items-start gap-3">
                          <div className="w-[40px] h-[40px] overflow-hidden rounded-full cursor-pointer">
                            <Image
                              src={
                                typeof c.author.profile_image === "string" &&
                                c.author.profile_image?.trim() !== ""
                                  ? c.author.profile_image
                                  : "/assets/profile/d.jpg"
                              }
                              alt="profile pic"
                              width={40}
                              height={40}
                              className="object-cover w-full h-full"
                              onError={(e: unknown) => {
                                if (e instanceof Event && e.target instanceof HTMLImageElement) {
                                  e.target.src = "/assets/profile/d.jpg";
                                }
                              }}
                              unoptimized
                            />
                          </div>
                          <div className="bg-gray-100 rounded-xl p-3 break-words w-[85%]">
                            <p className="text-sm font-semibold"> {c.author.username}</p>
                            <p className="text-gray-700 text-xs sm:text-sm ">{c.body}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm mb-4"> no comments</p>
                  )}

                  {/* add comment */}
                    <form
                      className="flex items-center gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleAddComment(
                          post.id,
                          commentInputs[post.id],
                          localStorage.getItem("token"),
                          setCommentInputs,
                          setSending,
                          setPosts 
                        );
                      }}
                    >
                    <input type="text" value={commentInputs[post.id] || ""}
                      onChange={(e) =>
                        setCommentInputs((prev) => ({
                          ...prev,
                          [post.id]: e.target.value,
                        }))
                      }
                      placeholder="Add a comment..."
                      className="flex-1 border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring focus:ring-blue-300"
                    />
                    <button type="submit" disabled={sending[post.id]}
                      className="bg-blue-500 text-white px-4 py-2 rounded-xl text-sm cursor-pointer disabled:opacity-50 hover:bg-blue-600"
                    >
                      {sending[post.id] ? "sending..." : "send"}
                    </button>
                  </form>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
