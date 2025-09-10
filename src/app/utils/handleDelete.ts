import { toast } from "react-toastify";

export const handleDelete = async (
  postId: number,
  token: string | null,
  onUpdatePosts: (callback: (prev: any[]) => any[]) => void
) => {
  if (!confirm("Do you want to delete this post?")) return;

  try {
    const res = await fetch(`/api/posts/deletePost/${postId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error( "Failed to delete this post");
    }

    toast.success(data.message || "Post deleted");
    onUpdatePosts((prev) => prev.filter((p) => p.id !== postId));
  } catch (err: any) {
    // toast.error(err.message);
    toast.error("Failed to delete the post");
  }
};
