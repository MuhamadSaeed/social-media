import { NextResponse } from "next/server";

interface GetContext {
  params: {
    id: string;
  };
}
export async function GET(req: Request, context: GetContext) {
  const { id } = context.params;

  const res = await fetch(`https://tarmeezacademy.com/api/v1/posts/${id}`, {
    method: "GET",
    cache: "no-store",
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

export async function PUT(req: Request, context: GetContext) {
  try {
    const { id } = await context.params;
    const token = req.headers.get("authorization");

    if (!token) 
      return NextResponse.json({ message: "No token" }, { status: 401 });

    const { title, body } = await req.json();

    const res = await fetch(`https://tarmeezacademy.com/api/v1/posts/${id}`, {
      method: "PUT",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, body }),
    });

    const dataText = await res.text();
    try {
      const data = JSON.parse(dataText);
      return NextResponse.json(data, { status: res.status });
    } catch {
      return NextResponse.json({ message: "Update failed", error: dataText }, { status: res.status });
    }
  } catch (error: any) {
    return NextResponse.json({ message: "Update error", error: error.message }, { status: 500 });
  }
}
