"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

type User = {
  profile_image?: { url?: string } | string;
};

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter()

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const profileImage =
    user?.profile_image && typeof user.profile_image === "object"
      ? user.profile_image.url || "/assets/profile/d.jpg"
      : typeof user?.profile_image === "string"
      ? user.profile_image
      : "/assets/profile/d.jpg";

  // logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token"); 
    setUser(null);
    window.location.href = "/"; 
  };

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="container mx-auto max-w-7xl px-6 py-4 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold text-gray-600" > EchoSpace</Link>

        {/* Right side */}
        <div className="flex gap-4 items-center">
          {user ? (
            <>
              <div className="w-[40px] h-[40px] overflow-hidden rounded-full cursor-pointer">
                <Image
                  src={profileImage}
                  alt="Profile"
                  width={40}
                  height={40}
                  className="object-cover w-full h-full"
                  onClick={() => {
                    const storedUser = localStorage.getItem("user");
                    if (!storedUser) return;
                    try {
                      const parsedUser = JSON.parse(storedUser);
                      const userId = parsedUser?.id;
                      if (userId) {
                        router.push(`/profile/${userId}`);
                      }
                    } catch {
                      return;
                    }
                  }}
                />
              </div>

              <button onClick={handleLogout}
                className="px-3 py-1 rounded-lg border cursor-pointer border-red-500 text-red-500 hover:bg-red-50"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login"
                className="px-4 py-2 rounded-lg text-blue-600 border cursor-pointer border-blue-600 hover:bg-blue-50"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="px-4 py-2 rounded-lg bg-blue-600 cursor-pointer text-white hover:bg-blue-700"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
