import nodemailer from "nodemailer";

// Kirim email lewat akun Gmail biasa menggunakan "App Password" (bukan
// password akun Gmail asli). Cara membuatnya ada di README bagian
// "Setup Email (Gmail)".
const GMAIL_USER = process.env.GMAIL_USER || "";
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD || "";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || GMAIL_USER;

const transporter =
  GMAIL_USER && GMAIL_APP_PASSWORD
    ? nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: GMAIL_USER,
          pass: GMAIL_APP_PASSWORD,
        },
      })
    : null;

const FROM = GMAIL_USER ? `ONE DIGITAL SOLUTION <${GMAIL_USER}>` : "ONE DIGITAL SOLUTION";

type OrderPayload = {
  name: string;
  whatsapp: string;
  email: string;
  serviceType: string;
  eventType?: string;
  eventDate?: string;
  budgetRange?: string;
  details: string;
};

type ContactPayload = {
  name: string;
  email: string;
  subject?: string;
  message: string;
};

// Semua fungsi email "fail-safe": kalau Gmail belum dikonfigurasi atau gagal kirim,
// fungsi hanya mengembalikan false tanpa melempar error — supaya data pemesanan/pesan
// tetap tersimpan di Supabase walau notifikasi email gagal.

export async function sendOrderEmails(order: OrderPayload) {
  if (!transporter) {
    console.warn("Gmail belum dikonfigurasi (GMAIL_USER / GMAIL_APP_PASSWORD kosong).");
    return false;
  }
  try {
    if (ADMIN_EMAIL) {
      await transporter.sendMail({
        from: FROM,
        to: ADMIN_EMAIL,
        subject: `Pesanan Baru: ${order.serviceType} — ${order.name}`,
        html: `
          <h2>Pesanan Baru Masuk</h2>
          <p><b>Nama:</b> ${order.name}</p>
          <p><b>WhatsApp:</b> ${order.whatsapp}</p>
          <p><b>Email:</b> ${order.email}</p>
          <p><b>Jenis Layanan:</b> ${order.serviceType}</p>
          <p><b>Jenis Acara/Kebutuhan:</b> ${order.eventType || "-"}</p>
          <p><b>Tanggal Acara/Deadline:</b> ${order.eventDate || "-"}</p>
          <p><b>Perkiraan Budget:</b> ${order.budgetRange || "-"}</p>
          <p><b>Detail Kebutuhan:</b><br/>${order.details.replace(/\n/g, "<br/>")}</p>
        `,
      });
    }
    await transporter.sendMail({
      from: FROM,
      to: order.email,
      subject: "Pesanan Anda Sudah Kami Terima — ONE DIGITAL SOLUTION",
      html: `
        <h2>Terima kasih, ${order.name}!</h2>
        <p>Pesanan Anda untuk layanan <b>${order.serviceType}</b> sudah kami terima.</p>
        <p>Tim kami akan menghubungi Anda melalui WhatsApp di <b>${order.whatsapp}</b> paling lambat 1x24 jam untuk konfirmasi detail dan penawaran.</p>
        <p>Salam,<br/>ONE DIGITAL SOLUTION</p>
      `,
    });
    return true;
  } catch (err) {
    console.error("Gagal mengirim email pesanan:", err);
    return false;
  }
}

export async function sendContactEmails(contact: ContactPayload) {
  if (!transporter) {
    console.warn("Gmail belum dikonfigurasi (GMAIL_USER / GMAIL_APP_PASSWORD kosong).");
    return false;
  }
  try {
    if (ADMIN_EMAIL) {
      await transporter.sendMail({
        from: FROM,
        to: ADMIN_EMAIL,
        subject: `Pesan Baru dari ${contact.name}${contact.subject ? " — " + contact.subject : ""}`,
        html: `
          <h2>Pesan Baru dari Form Kontak</h2>
          <p><b>Nama:</b> ${contact.name}</p>
          <p><b>Email:</b> ${contact.email}</p>
          <p><b>Subjek:</b> ${contact.subject || "-"}</p>
          <p><b>Pesan:</b><br/>${contact.message.replace(/\n/g, "<br/>")}</p>
        `,
      });
    }
    return true;
  } catch (err) {
    console.error("Gagal mengirim email kontak:", err);
    return false;
  }
}
