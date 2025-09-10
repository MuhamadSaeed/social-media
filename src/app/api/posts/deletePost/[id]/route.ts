import { NextResponse } from "next/server";

interface DeleteContext {
  params: {
    id: string;
  };
}

export async function DELETE(req: Request, context: DeleteContext) {
  const { id } = context.params;
  const token = req.headers.get("authorization");

  const res = await fetch(`https://tarmeezacademy.com/api/v1/posts/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: token || "",
    },
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
