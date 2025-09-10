import { toast } from "react-toastify";
import { Post } from "@/types";

export const handleDelete = async (
  postId: number,
  token: string | null,
  onUpdatePosts: (callback: (prev: Post[]) => Post[]) => void
) => {
  if (!confirm("Do you want to delete this post?")) return;

  try {
    const res = await fetch(`/api/posts/deletePost/${postId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data: { message?: string } = await res.json();

    if (!res.ok) {
      throw new Error("Failed to delete this post");
    }

    toast.success(data.message || "Post deleted");
    onUpdatePosts((prev) => prev.filter((p) => p.id !== postId));
  } catch (err: unknown) {
    if (err instanceof Error) toast.error(err.message);
    else toast.error("Failed to delete the post");
  }
};
