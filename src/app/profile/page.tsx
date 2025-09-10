"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProfileRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      router.push("/");
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      const myId = Number(parsedUser?.id);

      if (myId) {
        router.push(`/profile/${myId}`);
      } else {
        router.push("/");
      }
    } catch {
      router.push("/");
    }
  }, [router]);

  return     <div className="fixed inset-0 flex justify-center h-full items-center bg-black/50 z-50">
      <div className="w-12 h-12 border-4 border-gray-800 border-t-transparent rounded-full animate-spin"></div>
    </div>;
}
