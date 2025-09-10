import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { postId, body, token } = await req.json();

  const res = await fetch(`https://tarmeezacademy.com/api/v1/posts/${postId}/comments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ body }),
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
