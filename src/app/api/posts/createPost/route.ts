import { NextResponse } from "next/server";
export async function POST(req: Request) {
  const formData = await req.formData();
  const token = req.headers.get("authorization")!; 

  const res = await fetch("https://tarmeezacademy.com/api/v1/posts", {
    method: "POST",
    headers: {
      Authorization: token,
    },
    body: formData,
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
