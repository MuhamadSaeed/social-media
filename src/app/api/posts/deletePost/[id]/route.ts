import { NextResponse } from "next/server";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params; 
  const token = req.headers.get("authorization");

  const res = await fetch(`https://tarmeezacademy.com/api/v1/posts/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: token || "",
    },
  });

  const dataText = await res.text();
  try {
    const data = JSON.parse(dataText);
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: dataText }, { status: res.status });
  }
}
