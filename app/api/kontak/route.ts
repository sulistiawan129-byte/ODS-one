import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { sendContactEmails } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body;

    if (!name || !email || !message) {
      return NextResponse.json(
        { message: "Mohon lengkapi nama, email, dan pesan Anda." },
        { status: 400 }
      );
    }

    if (!supabaseAdmin) {
      return NextResponse.json(
        {
          message:
            "Server belum terhubung ke database. Pastikan environment variable Supabase sudah diatur.",
        },
        { status: 500 }
      );
    }

    const { error } = await supabaseAdmin.from("messages").insert({
      name,
      email,
      subject: subject || null,
      message,
    });

    if (error) {
      console.error("Supabase insert error (messages):", error);
      return NextResponse.json(
        { message: "Gagal mengirim pesan. Silakan coba lagi." },
        { status: 500 }
      );
    }

    await sendContactEmails({ name, email, subject, message });

    return NextResponse.json({ message: "Pesan berhasil dikirim." }, { status: 200 });
  } catch (err) {
    console.error("Contact API error:", err);
    return NextResponse.json(
      { message: "Terjadi kesalahan pada server. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
