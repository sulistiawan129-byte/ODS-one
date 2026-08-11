import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { sendOrderEmails } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, whatsapp, email, serviceType, eventType, eventDate, budgetRange, details } = body;

    if (!name || !whatsapp || !email || !serviceType || !details) {
      return NextResponse.json(
        { message: "Mohon lengkapi semua kolom wajib (bertanda *)." },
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

    const { error } = await supabaseAdmin.from("orders").insert({
      name,
      whatsapp,
      email,
      service_type: serviceType,
      event_type: eventType || null,
      event_date: eventDate || null,
      budget_range: budgetRange || null,
      details,
    });

    if (error) {
      console.error("Supabase insert error (orders):", error);
      return NextResponse.json(
        { message: "Gagal menyimpan pesanan. Silakan coba lagi." },
        { status: 500 }
      );
    }

    // Kirim email notifikasi & konfirmasi — kegagalan email tidak menggagalkan pesanan.
    await sendOrderEmails({
      name,
      whatsapp,
      email,
      serviceType,
      eventType,
      eventDate,
      budgetRange,
      details,
    });

    return NextResponse.json({ message: "Pesanan berhasil dikirim." }, { status: 200 });
  } catch (err) {
    console.error("Order API error:", err);
    return NextResponse.json(
      { message: "Terjadi kesalahan pada server. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
