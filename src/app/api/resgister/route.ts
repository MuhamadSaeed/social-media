import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const res = await fetch("https://tarmeezacademy.com/api/v1/register", {
      method: "POST",
      body: formData,
      headers: {
        Accept: "application/json",
      },
    });

    let data;
    const text = await res.text(); 
    try {
      data = JSON.parse(text); 
    } catch {
      data = { error: text }; 
    }

    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    // console.error("Server API error:", err);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
