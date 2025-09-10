import { Post } from "@/types";
import { toast } from "react-toastify";

export async function handleAddComment(
  postId: number,
  commentText: string,
  token: string | null, 
  setCommentText: (updater: any) => void, // takes calback, dosnt return anything
  setSending: (updater: any) => void, 
  // option(we use it in home page, not the deatis page) updater function takes the prev as post array, and return the prev+new
  setPosts?: (updater: (prev: Post[]) => Post[]) => void,
  // we said null cuz maybe there is no post, optional cuz we use it in page deatils only
  setPost?: (updater: (prev: Post | null) => Post | null) => void 
) {
  // check if there is a comment
  if (!commentText?.trim()) return;
  // check if there is a token and not null
  if (!token) {
    toast.error("Please login to add a comment");
    return;
  }

  try {
    // callback fun take the prev, and add to it the postid: true
    setSending((prev: any) => ({ ...prev, [postId]: true }));

    // after we make the status (true) sending => we send the comment 
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId, body: commentText, token }),
    });

    const data = await res.json();
    // console.log(data);
    
    if (!res.ok) throw new Error("failed to add comment");

    // check if it exists first cuz it is optional
    if (setPosts) {
      setPosts((prev) => 
        prev.map((p) => 
          //if post.id = the postId(that the user wants to add comment on it) => get the all post data(id, image, title, comments...)
          p.id === postId ? {
                ...p,
                // get prev comments(if there is, and add on it the comment data(body, created at))
                comments: [...(p.comments || []), data.data],
                comments_count: p.comments_count + 1,
              }

            // else if (if the post.id != the postId that we want to comment on it) => return the post and dont change anything
            : p
        )
      );
    }

    if (setPost) {
      setPost((prev) =>
        prev
          ? {
              ...prev,
              comments: [...prev.comments, data.data],
              comments_count: prev.comments_count + 1,
            }
          : prev
      );
    }
    // clear the input, btw we sent the setcomment in the page deatils as "() => setcomment("")"
    setCommentText((prev: any) => ({ ...prev, [postId]: "" }));
    toast.info("comment added")
  } catch (err: any) {
    // there is a problem in the api messages so i made it static
    toast.error("failed to add comment");
  } finally {
    setSending((prev: any) => ({ ...prev, [postId]: false }));
  }
}
