"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import { supabase } from "@/lib/supabaseClient";
import type { Invitation, InvitationRsvp } from "@/lib/invitations";
import { formatTanggalIndonesia, eventTypeLabelEN } from "@/lib/invitations";

// ============================================================
// CSS di-scope ke class ".jv" (bukan :root/body/*) supaya tidak bocor ke
// halaman lain di situs. Palet warna dasar tetap (gold/dark premium),
// hanya --gold utama yang mengikuti accent_color dari data undangan.
// ============================================================
function ThemeStyles({ accent, ornamentUrl }: { accent: string; ornamentUrl: string | null }) {
  return (
    <style>{`
.jv{
  --bg:#050504; --gold:${accent}; --gold2:#f1d9a4; --gold3:#8a6f3c;
  --text:#f3ead6; --muted:#b9ab8a; --line:rgba(205,164,94,.24);
  --shadow:0 24px 70px rgba(0,0,0,.55);
  --jv-ornament:${ornamentUrl ? `url(${ornamentUrl})` : "none"};
  margin:0;background:radial-gradient(circle at 16% 6%,rgba(205,164,94,.09),transparent 26%),radial-gradient(circle at 84% 18%,rgba(205,164,94,.06),transparent 26%),var(--bg);
  color:var(--text); font-family:var(--font-sans-inv),ui-sans-serif,sans-serif; -webkit-font-smoothing:antialiased;
  position:relative; min-height:100vh; overflow-x:hidden;
}
.jv *{box-sizing:border-box}
.jv button,.jv input,.jv textarea{font:inherit}
.jv button{cursor:pointer}
.jv button:focus-visible,.jv input:focus-visible,.jv textarea:focus-visible,.jv a:focus-visible{outline:2px solid var(--gold2); outline-offset:2px;}
.jv img{display:block;width:100%;height:100%;object-fit:cover}
.jv a{text-decoration:none;color:inherit}
.jv-shell{width:min(460px,100%);margin:0 auto;background:#070605;box-shadow:0 0 90px rgba(0,0,0,.55);overflow:hidden;position:relative}
.jv-shell::after{content:"";position:absolute;inset:0;z-index:5;pointer-events:none;box-shadow:inset 0 0 120px rgba(0,0,0,.55),inset 0 0 40px rgba(0,0,0,.35)}
.jv-content-bg{position:absolute;inset:0;z-index:0;opacity:.24;filter:grayscale(.35) sepia(.12) contrast(1.05) brightness(.75);pointer-events:none}
.jv-progress{position:fixed;top:0;left:0;height:2px;background:linear-gradient(90deg,var(--gold3),var(--gold2));z-index:200;width:0%;transition:width .1s linear}
.jv-cover{position:fixed;inset:0;z-index:250;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:32px;background:radial-gradient(circle at 50% 30%,rgba(205,164,94,.14),transparent 40%),linear-gradient(160deg,#0b0a07,#141009 55%,#070605);transition:opacity .7s ease, transform .7s ease, visibility .7s ease;overflow:hidden}
.jv-cover.jv-hide{opacity:0;transform:translateY(-24px);visibility:hidden;pointer-events:none}
.jv-cover-bg{position:absolute;inset:0;z-index:0}
.jv-cover-bg::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,rgba(5,4,3,.35),rgba(5,4,3,.88) 78%),linear-gradient(180deg,rgba(5,4,3,.55),rgba(5,4,3,.4) 40%,rgba(5,4,3,.82))}
.jv-cover .jv-frame{border:1px solid var(--line);border-radius:26px;padding:42px 28px;max-width:350px;background:linear-gradient(180deg,rgba(10,8,6,.55),rgba(10,8,6,.7));backdrop-filter:blur(6px);position:relative;z-index:1;box-shadow:0 30px 70px -20px rgba(0,0,0,.7)}
.jv-cover .jv-frame::before,.jv-cover .jv-frame::after{content:"";position:absolute;top:-14px;width:52px;height:52px;background-image:var(--jv-ornament);background-size:contain;background-repeat:no-repeat;background-position:center;opacity:.85;pointer-events:none}
.jv-cover .jv-frame::before{left:-14px}
.jv-cover .jv-frame::after{right:-14px;transform:scaleX(-1)}
.jv-kicker{text-align:center;text-transform:uppercase;letter-spacing:.2em;font-size:12.5px;color:#e0c07f;font-weight:600;font-family:var(--font-label),serif}
.jv-to-label{font-size:12.5px;color:var(--muted);margin-top:20px;font-family:var(--font-label),serif;letter-spacing:.1em;text-transform:uppercase}
.jv-to-name{font-family:var(--font-display),serif;font-size:21px;color:#fff0ca;margin-top:8px}
.jv-seal{width:92px;height:92px;border-radius:50%;margin:26px auto 6px;position:relative;cursor:pointer;background:radial-gradient(circle at 35% 30%,#e9c583,#a4711f 60%,#5c3d13);box-shadow:0 10px 26px rgba(0,0,0,.5), inset 0 2px 6px rgba(255,255,255,.25);display:grid;place-items:center;transition:transform .25s ease;border:1px solid rgba(0,0,0,.35);}
.jv-seal:hover{transform:scale(1.04)}
.jv-seal span{font:italic 28px var(--font-serif-alt),serif;color:#2a1a06;text-shadow:0 1px 0 rgba(255,255,255,.25)}
.jv-seal.jv-crack{animation:jvcrack .55s ease forwards}
@keyframes jvcrack{0%{transform:scale(1)}35%{transform:scale(1.14) rotate(-4deg)}60%{transform:scale(.92) rotate(3deg)}100%{transform:scale(2.6);opacity:0}}
.jv-tap-hint{font-size:12px;letter-spacing:.12em;color:var(--muted);margin-top:16px;text-transform:uppercase;font-family:var(--font-serif-alt),serif;font-weight:600}
.jv-section{position:relative;z-index:1;padding:74px 22px 84px;border-bottom:1px solid rgba(205,164,94,.08);overflow:hidden;background-image:repeating-linear-gradient(135deg,rgba(205,164,94,.02) 0px,rgba(205,164,94,.02) 1px,transparent 1px,transparent 46px)}
.jv-section.jv-full{min-height:88vh;display:flex;flex-direction:column;justify-content:center}
.jv-section::before,.jv-section::after{content:"";position:absolute;top:20px;width:58px;height:58px;background-image:var(--jv-ornament);background-size:contain;background-repeat:no-repeat;background-position:center;opacity:.85;pointer-events:none;z-index:2}
.jv-section::before{left:10px}
.jv-section::after{right:10px;transform:scaleX(-1)}
.jv-footnote{position:relative;z-index:1}
.jv-title{text-align:center}
.jv-title h2{margin:10px 0 0;font:600 clamp(28px,7vw,38px)/1.15 var(--font-display),serif;color:var(--gold2)}
.jv-script{font-family:var(--font-script),cursive;font-weight:400;color:var(--gold2);letter-spacing:.01em}
.jv-ornament{width:190px;height:24px;margin:20px auto;background-repeat:no-repeat;background-position:center;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='190' height='24' viewBox='0 0 190 24'><line x1='0' y1='12' x2='72' y2='12' stroke='%23cda45e' stroke-width='1' opacity='0.55'/><line x1='118' y1='12' x2='190' y2='12' stroke='%23cda45e' stroke-width='1' opacity='0.55'/><path d='M83 12 C87 4 95 4 95 12 C95 4 103 4 107 12 C103 20 95 20 95 12 C95 20 87 20 83 12 Z' fill='%23cda45e' opacity='0.85'/><circle cx='95' cy='12' r='1.6' fill='%23050403'/></svg>")}
.jv-copy{color:#dcceac;font-size:clamp(14.5px,3.6vw,16.5px);line-height:1.9;text-align:center;font-family:var(--font-serif-alt),serif;font-weight:500;letter-spacing:.005em}
.jv-reveal{opacity:0;transform:translateY(24px);transition:.8s cubic-bezier(.2,.7,.2,1)}
.jv-reveal.jv-visible{opacity:1;transform:none}
.jv-countdown .jv-count:nth-child(1){transition-delay:0s}
.jv-countdown .jv-count:nth-child(2){transition-delay:.08s}
.jv-countdown .jv-count:nth-child(3){transition-delay:.16s}
.jv-countdown .jv-count:nth-child(4){transition-delay:.24s}
.jv-gallery .jv-photo:nth-child(1){transition-delay:0s}
.jv-gallery .jv-photo:nth-child(2){transition-delay:.08s}
.jv-gallery .jv-photo:nth-child(3){transition-delay:.16s}
.jv-gallery .jv-photo:nth-child(4){transition-delay:.24s}
.jv-gallery .jv-photo:nth-child(5){transition-delay:.32s}
.jv-gallery .jv-photo:nth-child(6){transition-delay:.4s}
.jv-timeline .jv-story:nth-child(1){transition-delay:0s}
.jv-timeline .jv-story:nth-child(2){transition-delay:.12s}
.jv-timeline .jv-story:nth-child(3){transition-delay:.24s}
.jv-timeline .jv-story:nth-child(4){transition-delay:.36s}
.jv-choice-grid .jv-choice:nth-child(1){transition-delay:0s}
.jv-choice-grid .jv-choice:nth-child(2){transition-delay:.06s}
.jv-choice-grid .jv-choice:nth-child(3){transition-delay:.12s}
.jv-frame-corners{position:relative}
.jv-frame-corners::before,.jv-frame-corners::after{content:'';position:absolute;width:26px;height:26px;background-repeat:no-repeat;opacity:.85;pointer-events:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='26' height='26' viewBox='0 0 26 26'><path d='M1 25 C1 12 8 3 24 1' stroke='%23cda45e' stroke-width='1' fill='none' opacity='0.65'/><circle cx='24' cy='1' r='1.8' fill='%23cda45e' opacity='0.75'/></svg>")}
.jv-frame-corners::before{top:8px;left:8px}
.jv-frame-corners::after{bottom:8px;right:8px;transform:rotate(180deg)}
.jv-hero{position:relative;text-align:center;overflow:hidden}
.jv-hero-bg{position:absolute;inset:0;z-index:0}
.jv-hero-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,4,3,.35),rgba(5,4,3,.92) 78%,#050403),radial-gradient(circle at 50% 26%,rgba(205,164,94,.12),transparent 40%);}
.jv-hero>*:not(.jv-hero-bg){position:relative;z-index:1}
.jv-eyebrow{font-family:var(--font-label),serif;font-size:clamp(11px,3vw,12.5px);letter-spacing:.32em;color:#e9d4a4;text-transform:uppercase}
.jv-h1{margin:16px 0 0;font:500 clamp(40px,13vw,58px)/1.05 var(--font-script),cursive;color:var(--gold2);text-shadow:0 0 24px rgba(205,164,94,.25)}
.jv-h1 .jv-amp{display:block;font-size:clamp(18px,5vw,23px);margin:8px 0;color:#d3ad5c;font-family:var(--font-display),serif;font-style:italic;letter-spacing:.02em}
.jv-date{margin:20px 0 0;color:#efd799;letter-spacing:.16em;font-size:13.5px;font-family:var(--font-serif-alt),serif;font-weight:600}
.jv-countdown{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:22px 0}
.jv-count{padding:12px 4px;border:1px solid var(--line);border-radius:10px;text-align:center;background:rgba(11,9,7,.55)}
.jv-count strong{display:block;color:var(--gold2);font:600 22px var(--font-display),serif}
.jv-count span{font-size:10px;color:var(--muted);letter-spacing:.05em;text-transform:uppercase;font-family:var(--font-serif-alt),serif;font-weight:600}
.jv-invitee{margin-top:6px;padding:16px;border:1px solid var(--line);border-radius:16px;background:rgba(255,255,255,.02)}
.jv-invitee small{color:var(--muted);font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;font-family:var(--font-label),serif}
.jv-invitee b{display:block;margin-top:7px;color:#fff0ca;font-family:var(--font-display),serif;font-weight:500;font-size:16px}
.jv-btn-gold,.jv-btn-ghost{width:100%;height:50px;border-radius:13px;border:1px solid var(--gold3);font-weight:600;letter-spacing:.03em;transition:.2s ease;font-size:14.5px}
.jv-btn-gold{background:linear-gradient(135deg,#a47129,#f0c86f 48%,#a56e22);color:#211607;box-shadow:0 12px 26px rgba(205,164,94,.16)}
.jv-btn-gold:hover{transform:translateY(-1px)}
.jv-btn-ghost{background:#0c0a07;color:#ecd79e}
.jv-scroll{margin-top:20px;color:var(--gold2);font-size:19px;animation:jvbob 1.8s infinite}
@keyframes jvbob{50%{transform:translateY(7px)}}
.jv-couple-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:24px}
.jv-person{padding:18px 12px 20px;border:1px solid var(--line);border-radius:18px;background:linear-gradient(180deg,rgba(205,164,94,.06),rgba(255,255,255,.01));text-align:center}
.jv-avatar{width:100px;height:100px;border-radius:50%;overflow:hidden;margin:0 auto 12px;border:1px solid var(--gold3);position:relative;background:#161310}
.jv-person h3{margin:4px 0;color:#e4bd69;font-family:var(--font-display),serif;font-weight:500;font-size:16.5px}
.jv-person p{font-size:13.5px;color:#c2b291;line-height:1.6;margin:0;font-family:var(--font-serif-alt),serif;font-weight:500}
.jv-timeline{position:relative;margin-top:26px}
.jv-timeline::before{content:"";position:absolute;left:18px;top:0;bottom:0;width:1px;background:linear-gradient(var(--gold3),transparent)}
.jv-story{position:relative;padding:0 0 26px 54px}
.jv-story .jv-dot{position:absolute;left:9px;top:2px;width:19px;height:19px;border-radius:50%;background:#0b0906;border:1px solid var(--gold)}
.jv-story h4{margin:0;color:#e7c36e;font-family:var(--font-display),serif;font-weight:500;font-size:15.5px}
.jv-story p{margin:8px 0 0;color:#c2b291;font-size:14px;line-height:1.7;font-family:var(--font-serif-alt),serif;font-weight:500}
.jv-gallery{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:24px}
.jv-photo{border-radius:18px;overflow:hidden;border:1px solid var(--line);position:relative;cursor:pointer;box-shadow:0 14px 30px -14px rgba(0,0,0,.5)}
.jv-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,rgba(0,0,0,.7));z-index:1;opacity:.6;transition:opacity .4s ease}
.jv-photo:hover::after{opacity:.85}
.jv-photo::before{content:"⤢";position:absolute;top:10px;right:10px;z-index:2;width:26px;height:26px;border-radius:50%;background:rgba(5,4,3,.55);border:1px solid rgba(255,255,255,.18);color:#f1d9a4;font-size:12px;display:flex;align-items:center;justify-content:center;opacity:0;transform:scale(.7);transition:.3s ease}
.jv-photo:hover::before{opacity:1;transform:scale(1)}
.jv-photo-img{transition:transform .7s cubic-bezier(.2,.7,.2,1)}
.jv-photo:hover .jv-photo-img{transform:scale(1.08)}
.jv-photo.jv-hero-shot{grid-column:1/-1;height:230px}
.jv-photo.jv-mini{height:150px}
.jv-lightbox{position:fixed;inset:0;background:rgba(0,0,0,.94);z-index:290;display:flex;align-items:center;justify-content:center;padding:22px;opacity:0;visibility:hidden;transition:opacity .35s ease,visibility .35s ease;}
.jv-lightbox.jv-show{opacity:1;visibility:visible}
.jv-lightbox-card{width:min(400px,100%);border-radius:20px;overflow:hidden;border:1px solid var(--gold3);position:relative;box-shadow:var(--shadow);background:#0c0a08;transform:scale(.94);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.jv-lightbox.jv-show .jv-lightbox-card{transform:scale(1)}
.jv-lb-img-wrap{position:relative;width:100%;height:60vh;background:#0c0a08;overflow:hidden}
.jv-lb-fade{position:absolute;inset:0;animation:jvLbFade .4s ease}
@keyframes jvLbFade{from{opacity:0;transform:scale(1.03)}to{opacity:1;transform:scale(1)}}
.jv-lb-dots{position:absolute;left:0;right:0;bottom:12px;display:flex;justify-content:center;gap:6px;z-index:2}
.jv-lb-dots span{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.3);transition:.3s}
.jv-lb-dots span.jv-dot-active{background:var(--gold2);width:16px;border-radius:4px}
.jv-closebox{position:absolute;top:12px;right:12px;width:38px;height:38px;border-radius:50%;border:1px solid var(--line);background:rgba(10,9,7,.8);color:var(--gold2);z-index:2}
.jv-lb-nav{position:absolute;top:50%;transform:translateY(-50%);width:38px;height:38px;border-radius:50%;border:1px solid var(--line);background:rgba(10,9,7,.7);color:var(--gold2);z-index:2}
.jv-lb-prev{left:8px}.jv-lb-next{right:8px}
.jv-event-card{margin-top:16px;padding:22px 20px;border-radius:18px;position:relative;background:linear-gradient(180deg,rgba(205,164,94,.08),rgba(255,255,255,.015));box-shadow:0 18px 40px -20px rgba(0,0,0,.6);isolation:isolate}
.jv-event-card::before{content:"";position:absolute;inset:0;border-radius:18px;padding:1px;background:linear-gradient(135deg,rgba(205,164,94,.55),rgba(205,164,94,.08) 40%,rgba(205,164,94,.35));-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}
.jv-event-card h3{text-align:center;color:#e4bd68;letter-spacing:.12em;font-size:14.5px;font-family:var(--font-label),serif;font-weight:600}
.jv-event-card p{text-align:center;color:#d6c7a3;font-size:14.5px;line-height:1.75;margin:5px 0;font-family:var(--font-serif-alt),serif;font-weight:500}
.jv-icon{width:52px;height:52px;border-radius:50%;border:1px solid var(--gold3);display:grid;place-items:center;margin:0 auto 12px;color:var(--gold2);font-size:20px}
.jv-map-wrap{margin-top:18px;border-radius:20px;border:1px solid var(--line);overflow:hidden;height:220px;position:relative;filter:grayscale(.25) sepia(.18) contrast(1.03)}
.jv-map-wrap iframe{width:100%;height:100%;border:0;display:block}
.jv-btn-row{display:flex;gap:10px;margin-top:14px}
.jv-wish{border:1px solid var(--line);border-radius:14px;padding:15px 16px;margin-top:10px;background:rgba(255,255,255,.015)}
.jv-wish b{color:#f0dda9;font-family:var(--font-display),serif;font-weight:500;font-size:14px}
.jv-wish p{margin:6px 0 0;color:#c8b992;font-size:14px;line-height:1.65;font-family:var(--font-serif-alt),serif;font-weight:500}
.jv-choice-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:20px}
.jv-choice{height:48px;border-radius:13px;border:1px solid var(--line);background:#0c0a08;color:#dfc994;font-weight:600;font-size:12.5px}
.jv-choice.jv-active{background:linear-gradient(135deg,#a47129,#efc66e);color:#211607}
.jv-field{margin-top:16px}
.jv-field label{display:block;margin-bottom:8px;font-size:11.5px;color:#c6b78f;letter-spacing:.08em;text-transform:uppercase;font-family:var(--font-label),serif}
.jv-field input,.jv-field textarea{width:100%;padding:0 14px;border-radius:12px;border:1px solid var(--line);background:#080705;color:#fff0ca;outline:none;font-size:15px}
.jv-field input{height:48px}
.jv-field textarea{padding:13px 14px;min-height:74px;resize:none}
.jv-counter{display:flex;justify-content:center;align-items:center;gap:24px;margin:18px 0}
.jv-counter button{width:42px;height:42px;border-radius:50%;border:1px solid var(--gold3);background:#0b0906;color:var(--gold2);font-size:20px}
.jv-counter strong{font-size:26px;color:var(--gold2);font-family:var(--font-display),serif}
.jv-success,.jv-pass{margin-top:18px;padding:24px 20px;border:1px solid var(--line);border-radius:18px;text-align:center;background:linear-gradient(180deg,rgba(205,164,94,.07),rgba(255,255,255,.01))}
.jv-hidden{display:none!important}
.jv-code{font-size:34px;letter-spacing:.14em;color:var(--gold2);font-weight:700;margin:10px 0;font-family:var(--font-display),serif}
.jv-qr{width:150px;height:150px;margin:10px auto 14px;padding:9px;background:#f5ebd9;border-radius:8px}
.jv-closing{text-align:center;background:radial-gradient(circle at 50% 72%,rgba(205,164,94,.16),transparent 32%),radial-gradient(circle at 15% 15%,rgba(205,164,94,.06),transparent 30%),#090806}
.jv-bouquet{font-size:48px;margin-bottom:14px;filter:sepia(.5) saturate(.6)}
.jv-bottom-nav{position:fixed;z-index:60;left:50%;bottom:0;transform:translateX(-50%);width:min(460px,100%);display:grid;background:rgba(7,7,6,.95);backdrop-filter:blur(14px);border-top:1px solid var(--line)}
.jv-bottom-nav a{padding:12px 2px 13px;text-align:center;color:#c2b28c;font-size:11px;transition:.2s;font-family:var(--font-serif-alt),serif;font-weight:600;letter-spacing:.02em}
.jv-bottom-nav a.jv-active{color:var(--gold2)}
.jv-bottom-nav span{display:block;font-size:19px;margin-bottom:3px}
.jv-music{position:fixed;z-index:210;top:14px;right:max(14px,calc((100vw - 460px)/2 + 14px));width:42px;height:42px;border-radius:50%;border:1px solid var(--line);background:rgba(8,8,7,.86);color:var(--gold2);box-shadow:var(--shadow);font-size:16px}
.jv-music.jv-playing{animation:jvspin 4.2s linear infinite}
@keyframes jvspin{to{transform:rotate(360deg)}}
.jv-toast{position:fixed;left:50%;bottom:78px;transform:translateX(-50%);z-index:220;display:none;padding:11px 18px;border-radius:999px;background:#17130d;border:1px solid var(--gold3);color:#f0d392;font-size:13px;box-shadow:var(--shadow);font-family:var(--font-serif-alt),serif;font-weight:600}
.jv-toast.jv-show{display:block}
.jv-footnote{text-align:center;font-size:12px;color:#8f8467;padding:20px 24px 106px;font-family:var(--font-serif-alt),serif;font-style:italic;line-height:1.7}
`}</style>
  );
}

function useReveal(deps: any[]) {
  useEffect(() => {
    const els = document.querySelectorAll(".jv-reveal:not(.jv-visible)");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("jv-visible")),
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

function useCountdown(targetDate: string) {
  const [left, setLeft] = useState({ d: "00", h: "00", m: "00", s: "00" });
  useEffect(() => {
    if (!targetDate) return;
    const target = new Date(targetDate).getTime();
    const pad = (n: number) => String(Math.max(0, n)).padStart(2, "0");
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setLeft({
        d: pad(Math.floor(diff / 86400000)),
        h: pad(Math.floor((diff / 3600000) % 24)),
        m: pad(Math.floor((diff / 60000) % 60)),
        s: pad(Math.floor((diff / 1000) % 60)),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetDate]);
  return left;
}

function generateGuestCode(name: string) {
  const cleaned = (name || "Guest").replace(/[^A-Za-z]/g, "").toUpperCase();
  const a = cleaned[0] || "G";
  const b = cleaned[cleaned.length - 1] || "X";
  // 2 huruf awal/akhir nama + 3 digit acak (~67.600 kombinasi per pasangan huruf)
  // supaya risiko dua tamu dapat kode sama nyaris nol, bahkan untuk tamu ratusan orang.
  const digits = Math.floor(100 + Math.random() * 900);
  return a + b + digits;
}

function buildIcs(invitation: Invitation) {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0"];
  invitation.sessions.forEach((s) => {
    if (!s.date) return;
    const dt = s.date.replace(/-/g, "");
    const t1 = (s.time_start || "00:00").replace(":", "") + "00";
    const t2 = (s.time_end || s.time_start || "23:59").replace(":", "") + "00";
    lines.push(
      "BEGIN:VEVENT",
      `SUMMARY:${s.label} — ${invitation.groom_name} & ${invitation.bride_name}`,
      `DTSTART:${dt}T${t1}`,
      `DTEND:${dt}T${t2}`,
      `LOCATION:${s.location}${s.address ? ", " + s.address : ""}`,
      "END:VEVENT"
    );
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export default function JavaneseElegantTheme({
  invitation,
  initialRsvps,
  guestName,
}: {
  invitation: Invitation;
  initialRsvps: InvitationRsvp[];
  guestName?: string;
}) {
  const accent = invitation.accent_color || "#cda45e";
  const [opened, setOpened] = useState(false);
  const [cracking, setCracking] = useState(false);
  const [rsvps, setRsvps] = useState(initialRsvps);
  const [activeSection, setActiveSection] = useState("home");
  const [toast, setToast] = useState("");
  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  const primarySession = invitation.sessions[0];
  const targetDate = primarySession?.date ? `${primarySession.date}T${primarySession.time_start || "00:00"}:00` : "";
  const countdown = useCountdown(targetDate);

  useReveal([opened]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  }

  // ---------- scroll progress + active section ----------
  const sectionIds = useMemo(() => {
    const ids = ["home"];
    if (invitation.gallery.length > 0) ids.push("gallery");
    if (invitation.sessions.length > 0) ids.push("event");
    if (primarySession?.location || primarySession?.address || primarySession?.maps_url) ids.push("location");
    ids.push("rsvp");
    return ids;
  }, [invitation.gallery.length, invitation.sessions.length, primarySession]);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
      const bar = document.getElementById("jv-progress-bar");
      if (bar) bar.style.width = pct + "%";
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActiveSection(e.target.id)),
      { threshold: 0.4 }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [sectionIds, opened]);

  // ---------- open cover ----------
  function openInvitation() {
    setCracking(true);
    if (!musicPlaying) toggleMusic();
    setTimeout(() => {
      setOpened(true);
      document.getElementById("home")?.scrollIntoView({ behavior: "smooth" });
    }, 480);
  }

  // ---------- musik: file asli (kalau diupload) atau nada ambient (fallback) ----------
  function toggleMusic() {
    if (invitation.music_url) {
      const el = audioElRef.current;
      if (!el) return;
      if (musicPlaying) {
        el.pause();
        setMusicPlaying(false);
      } else {
        el.play().catch(() => {});
        setMusicPlaying(true);
      }
      return;
    }

    if (!musicPlaying) {
      audioCtxRef.current = audioCtxRef.current || new (window.AudioContext || (window as any).webkitAudioContext)();
      const ctx = audioCtxRef.current;
      const notes = [261.63, 329.63, 392.0, 523.25];
      let i = 0;
      const playNote = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[i % notes.length];
        gain.gain.value = 0;
        gain.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 0.15);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.1);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.2);
        i++;
      };
      playNote();
      musicTimerRef.current = setInterval(playNote, 900);
      setMusicPlaying(true);
    } else {
      if (musicTimerRef.current) clearInterval(musicTimerRef.current);
      setMusicPlaying(false);
    }
  }

  // ---------- calendar ----------
  function addToCalendar() {
    const blob = new Blob([buildIcs(invitation)], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Undangan-${invitation.groom_name}-${invitation.bride_name}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("File kalender diunduh");
  }

  // ---------- gallery lightbox ----------
  const [lbOpen, setLbOpen] = useState(false);
  const [lbIndex, setLbIndex] = useState(0);
  function openLightbox(i: number) {
    setLbIndex(i);
    setLbOpen(true);
  }
  function navLightbox(dir: number) {
    setLbIndex((prev) => (prev + dir + invitation.gallery.length) % invitation.gallery.length);
  }

  // ---------- RSVP ----------
  const [attendance, setAttendance] = useState<"hadir" | "tidak_hadir" | "ragu">("hadir");
  const [guestCount, setGuestCount] = useState(2);
  const [rsvpName, setRsvpName] = useState(guestName || "");
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [passInfo, setPassInfo] = useState<{ name: string; code: string; count: number } | null>(null);

  async function submitRsvp(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) {
      setRsvpStatus("error");
      return;
    }
    setRsvpStatus("loading");
    const code = attendance === "hadir" ? generateGuestCode(rsvpName) : null;
    const { data, error } = await supabase
      .from("invitation_rsvps")
      .insert({
        invitation_id: invitation.id,
        name: rsvpName,
        attendance,
        guest_count: attendance === "hadir" ? guestCount : 0,
        message: rsvpMessage || null,
        guest_code: code,
      })
      .select()
      .single();

    if (error) {
      setRsvpStatus("error");
      return;
    }

    setRsvps((prev) => [data as InvitationRsvp, ...prev]);
    setRsvpStatus("success");

    if (attendance === "hadir" && code) {
      setPassInfo({ name: rsvpName, code, count: guestCount });
      const payload = `INVITATION:${invitation.slug}|GUEST:${rsvpName}|CODE:${code}|QTY:${guestCount}`;
      try {
        const url = await QRCode.toDataURL(payload, { width: 300, color: { dark: "#1b1204", light: "#f5ebd9" } });
        setQrDataUrl(url);
      } catch {
        setQrDataUrl("");
      }
    }
    showToast(attendance === "hadir" ? "Konfirmasi kehadiran tersimpan" : "Konfirmasi tersimpan, terima kasih");
  }

  function shareGuestPass() {
    if (!passInfo) return;
    const text = `Kode tamu saya untuk undangan ${invitation.groom_name} & ${invitation.bride_name}: ${passInfo.code}`;
    if (navigator.share) {
      navigator.share({ title: "Guest Pass", text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      showToast("Kode disalin");
    }
  }

  const hadirCount = useMemo(
    () => rsvps.filter((r) => r.attendance === "hadir").reduce((sum, r) => sum + r.guest_count, 0),
    [rsvps]
  );

  const navItems = [
    { id: "home", icon: "⌂", label: "Home" },
    ...(invitation.gallery.length > 0 ? [{ id: "gallery", icon: "▦", label: "Galeri" }] : []),
    ...(invitation.sessions.length > 0 ? [{ id: "event", icon: "◷", label: "Acara" }] : []),
    ...(primarySession?.location || primarySession?.address || primarySession?.maps_url ? [{ id: "location", icon: "⌖", label: "Lokasi" }] : []),
    { id: "rsvp", icon: "✓", label: "RSVP" },
  ];

  return (
    <div className="jv">
      <ThemeStyles accent={accent} ornamentUrl={invitation.ornament_url} />

      <div className="jv-progress" id="jv-progress-bar" />

      {/* ---------- COVER ---------- */}
      <div className={`jv-cover ${opened ? "jv-hide" : ""}`}>
        {invitation.cover_photo_url && (
          <div className="jv-cover-bg" aria-hidden="true">
            <Image src={invitation.cover_photo_url} alt="" fill sizes="460px" style={{ objectFit: "cover" }} priority />
          </div>
        )}
        <div className="jv-frame jv-reveal jv-visible jv-frame-corners">
          <div className="jv-kicker">{eventTypeLabelEN[invitation.event_type]} Invitation</div>
          <div className="jv-script" style={{ fontSize: 32, marginTop: 10 }}>
            {invitation.groom_name} &amp; {invitation.bride_name}
          </div>
          <div className="jv-to-label">Kepada Yth.</div>
          <div className="jv-to-name">{guestName || "Bapak/Ibu/Saudara/i"}</div>
          <div className={`jv-seal ${cracking ? "jv-crack" : ""}`} onClick={openInvitation}>
            <span>
              {invitation.groom_name[0]}
              {invitation.bride_name[0]}
            </span>
          </div>
          <div className="jv-tap-hint">Ketuk untuk membuka</div>
        </div>
      </div>

      <button className={`jv-music ${musicPlaying ? "jv-playing" : ""}`} onClick={toggleMusic} aria-label="Putar musik">
        ♫
      </button>
      {invitation.music_url && <audio ref={audioElRef} src={invitation.music_url} loop preload="none" />}

      <div className="jv-shell">
        {invitation.background_photo_url && (
          <div className="jv-content-bg" aria-hidden="true">
            <Image src={invitation.background_photo_url} alt="" fill sizes="460px" style={{ objectFit: "cover" }} />
          </div>
        )}
        {/* ---------- HERO ---------- */}
        <section className="jv-section jv-full jv-hero" id="home">
          {invitation.cover_photo_url && (
            <div className="jv-hero-bg">
              <Image src={invitation.cover_photo_url} alt="" fill sizes="460px" style={{ objectFit: "cover", filter: "saturate(.85) brightness(.55)" }} priority />
            </div>
          )}
          <div className="jv-eyebrow jv-reveal">{eventTypeLabelEN[invitation.event_type]} Of</div>
          <h1 className="jv-h1 jv-reveal">
            {invitation.groom_name}
            <span className="jv-amp">&amp;</span>
            {invitation.bride_name}
          </h1>
          {primarySession?.date && (
            <div className="jv-date jv-reveal">
              {formatTanggalIndonesia(primarySession.date)} {primarySession.location ? `· ${primarySession.location}` : ""}
            </div>
          )}
          {targetDate && (
            <div className="jv-countdown jv-reveal">
              <div className="jv-count"><strong>{countdown.d}</strong><span>Hari</span></div>
              <div className="jv-count"><strong>{countdown.h}</strong><span>Jam</span></div>
              <div className="jv-count"><strong>{countdown.m}</strong><span>Menit</span></div>
              <div className="jv-count"><strong>{countdown.s}</strong><span>Detik</span></div>
            </div>
          )}
          <div className="jv-invitee jv-reveal jv-frame-corners">
            <small>Kepada Yth.</small>
            <b>{guestName || "Bapak/Ibu/Saudara/i Tamu Undangan"}</b>
          </div>
          <div className="jv-scroll">⌄</div>
        </section>

        {/* ---------- MEMPELAI ---------- */}
        <section className="jv-section" id="couple">
          <div className="jv-title jv-reveal">
            <div className="jv-kicker">Bride &amp; Groom</div>
            <h2 className="jv-script" style={{ fontSize: 38 }}>Kedua Mempelai</h2>
          </div>
          <div className="jv-ornament jv-reveal" />
          <div className="jv-couple-grid">
            <div className="jv-person jv-reveal jv-frame-corners">
              <div className="jv-avatar">
                {invitation.groom_photo_url && (
                  <Image src={invitation.groom_photo_url} alt={invitation.groom_name} fill sizes="100px" style={{ objectFit: "cover" }} />
                )}
              </div>
              <h3>{invitation.groom_full_name || invitation.groom_name}</h3>
              {invitation.groom_parents && <p>Putra dari<br />{invitation.groom_parents}</p>}
            </div>
            <div className="jv-person jv-reveal jv-frame-corners">
              <div className="jv-avatar">
                {invitation.bride_photo_url && (
                  <Image src={invitation.bride_photo_url} alt={invitation.bride_name} fill sizes="100px" style={{ objectFit: "cover" }} />
                )}
              </div>
              <h3>{invitation.bride_full_name || invitation.bride_name}</h3>
              {invitation.bride_parents && <p>Putri dari<br />{invitation.bride_parents}</p>}
            </div>
          </div>
        </section>

        {/* ---------- LOVE STORY ---------- */}
        {invitation.love_story.length > 0 && (
          <section className="jv-section" id="story">
            <div className="jv-title jv-reveal">
              <div className="jv-kicker">Our Journey</div>
              <h2 className="jv-script" style={{ fontSize: 38 }}>Kisah Kami</h2>
            </div>
            <div className="jv-ornament jv-reveal" />
            <div className="jv-timeline">
              {invitation.love_story.map((s, i) => (
                <div key={i} className="jv-story jv-reveal">
                  <span className="jv-dot" />
                  <h4>{s.title} · {s.date}</h4>
                  <p>{s.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ---------- GALERI ---------- */}
        {invitation.gallery.length > 0 && (
          <section className="jv-section" id="gallery">
            <div className="jv-title jv-reveal">
              <div className="jv-kicker">Our Moments</div>
              <h2 className="jv-script" style={{ fontSize: 38 }}>Galeri</h2>
            </div>
            <div className="jv-ornament jv-reveal" />
            <div className="jv-gallery">
              {invitation.gallery.map((url, i) => (
                <div
                  key={i}
                  className={`jv-photo jv-reveal ${i === 0 ? "jv-hero-shot" : "jv-mini"}`}
                  onClick={() => openLightbox(i)}
                  style={{ position: "relative" }}
                >
                  <Image
                    src={url}
                    alt={`Galeri ${i + 1}`}
                    fill
                    sizes={i === 0 ? "420px" : "210px"}
                    className="jv-photo-img"
                    style={{ objectFit: "cover" }}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ---------- ACARA ---------- */}
        {invitation.sessions.length > 0 && (
          <section className="jv-section" id="event">
            <div className="jv-title jv-reveal">
              <div className="jv-kicker">Save The Date</div>
              <h2 className="jv-script" style={{ fontSize: 38 }}>Waktu Acara</h2>
            </div>
            <div className="jv-ornament jv-reveal" />
            {invitation.sessions.map((s, i) => (
              <div key={i} className="jv-event-card jv-reveal">
                <div className="jv-icon">{i === 0 ? "💍" : "🥂"}</div>
                <h3>{s.label.toUpperCase()}</h3>
                <p>{formatTanggalIndonesia(s.date)}</p>
                <p>{s.time_start}{s.time_end ? ` – ${s.time_end}` : ""} WIB</p>
                <p>{s.location}{s.address ? <><br />{s.address}</> : null}</p>
              </div>
            ))}
            <button className="jv-btn-gold jv-reveal" style={{ marginTop: 16 }} onClick={addToCalendar}>
              ＋ Tambahkan ke Kalender
            </button>
          </section>
        )}

        {/* ---------- LOKASI ---------- */}
        {(primarySession?.location || primarySession?.address || primarySession?.maps_url) && (
          <section className="jv-section" id="location">
            <div className="jv-title jv-reveal">
              <div className="jv-kicker">Venue</div>
              <h2 className="jv-script" style={{ fontSize: 38 }}>Lokasi Acara</h2>
            </div>
            <div className="jv-ornament jv-reveal" />
            <div className="jv-event-card jv-reveal">
              <h3>{primarySession.location?.toUpperCase()}</h3>
              {primarySession.address && <p>{primarySession.address}</p>}
            </div>
            {primarySession.address && (
              <div className="jv-map-wrap jv-reveal">
                <iframe loading="lazy" title="Lokasi acara" src={`https://www.google.com/maps?q=${encodeURIComponent(primarySession.address)}&output=embed`} />
              </div>
            )}
            {primarySession.maps_url && (
              <div className="jv-btn-row jv-reveal">
                <a className="jv-btn-gold" style={{ display: "flex", alignItems: "center", justifyContent: "center" }} target="_blank" rel="noopener noreferrer" href={primarySession.maps_url}>
                  Buka Google Maps
                </a>
              </div>
            )}
          </section>
        )}

        {/* ---------- TANDA KASIH ---------- */}
        {invitation.gift_info.length > 0 && (
          <section className="jv-section" id="gift">
            <div className="jv-title jv-reveal">
              <div className="jv-kicker">With Blessings</div>
              <h2 className="jv-script" style={{ fontSize: 38 }}>Tanda Kasih</h2>
            </div>
            <div className="jv-ornament jv-reveal" />
            <p className="jv-copy jv-reveal" style={{ marginBottom: 8 }}>
              Doa restu Anda adalah hadiah terbaik. Jika ingin memberi tanda kasih,
              kami sediakan juga opsi berikut.
            </p>
            {invitation.gift_info.map((g, i) => (
              <div key={i} className="jv-event-card jv-reveal">
                <h3>{g.label.toUpperCase()}</h3>
                <p style={{ fontFamily: "var(--font-display)", fontSize: 20, letterSpacing: "0.04em", color: "var(--gold2)" }}>
                  {g.number}
                </p>
                <p>a.n {g.holder}</p>
                <div className="jv-btn-row" style={{ marginTop: 10 }}>
                  <button
                    type="button"
                    className="jv-btn-ghost"
                    onClick={() => {
                      navigator.clipboard.writeText(g.number);
                      showToast("Nomor disalin");
                    }}
                  >
                    Salin Nomor
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* ---------- RSVP + UCAPAN ---------- */}
        <section className="jv-section" id="rsvp">
          <div className="jv-title jv-reveal">
            <div className="jv-kicker">Reservation</div>
            <h2 className="jv-script" style={{ fontSize: 38 }}>Konfirmasi Kehadiran</h2>
          </div>
          <div className="jv-ornament jv-reveal" />
          {hadirCount > 0 && <p className="jv-copy jv-reveal" style={{ marginBottom: 8 }}>{hadirCount} tamu telah konfirmasi hadir</p>}

          {rsvpStatus === "success" ? (
            <>
              <div className="jv-success jv-frame-corners">
                <div style={{ fontSize: 30, color: "var(--gold2)" }}>✓</div>
                <h3 className="jv-script" style={{ fontSize: 30, margin: "8px 0" }}>Terima Kasih</h3>
                <p className="jv-copy">
                  {attendance === "hadir"
                    ? "Konfirmasi kehadiran Anda berhasil kami terima. Sampai jumpa di hari bahagia kami."
                    : "Terima kasih atas konfirmasi dan doa terbaik Anda."}
                </p>
              </div>
              {passInfo && (
                <div className="jv-pass jv-frame-corners">
                  <div className="jv-kicker">{invitation.event_type === "pernikahan" ? "Wedding" : eventTypeLabelEN[invitation.event_type].replace("The ", "")} Guest Pass</div>
                  <div className="jv-ornament" />
                  <div style={{ fontWeight: 600, fontFamily: "var(--font-display)" }}>{passInfo.name}</div>
                  <div className="jv-code">{passInfo.code}</div>
                  {qrDataUrl && (
                    <div className="jv-qr">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={qrDataUrl} alt="QR Guest Pass" />
                    </div>
                  )}
                  <div style={{ color: "#d9be80", fontWeight: 600, fontFamily: "var(--font-display)" }}>{passInfo.count} Orang</div>
                  <p className="jv-copy" style={{ fontSize: 11.5, marginTop: 8 }}>
                    Tunjukkan QR atau sebutkan kode ini kepada petugas saat tiba di lokasi acara.
                  </p>
                  <div className="jv-btn-row" style={{ marginTop: 12 }}>
                    <button className="jv-btn-ghost" onClick={shareGuestPass}>Bagikan Kode</button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <form onSubmit={submitRsvp}>
              <div className="jv-choice-grid jv-reveal">
                <button type="button" className={`jv-choice ${attendance === "hadir" ? "jv-active" : ""}`} onClick={() => setAttendance("hadir")}>✓ Hadir</button>
                <button type="button" className={`jv-choice ${attendance === "ragu" ? "jv-active" : ""}`} onClick={() => setAttendance("ragu")}>Ragu</button>
                <button type="button" className={`jv-choice ${attendance === "tidak_hadir" ? "jv-active" : ""}`} onClick={() => setAttendance("tidak_hadir")}>Tidak Hadir</button>
              </div>
              <div className="jv-field jv-reveal">
                <label>Nama Tamu</label>
                <input required value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} placeholder="Nama Anda" />
              </div>
              {attendance === "hadir" && (
                <div className="jv-field jv-reveal">
                  <label style={{ textAlign: "center", display: "block" }}>Jumlah tamu yang hadir</label>
                  <div className="jv-counter">
                    <button type="button" onClick={() => setGuestCount((c) => Math.max(1, c - 1))} aria-label="Kurangi">−</button>
                    <strong>{guestCount}</strong>
                    <button type="button" onClick={() => setGuestCount((c) => Math.min(10, c + 1))} aria-label="Tambah">+</button>
                  </div>
                </div>
              )}
              <div className="jv-field jv-reveal">
                <label>Ucapan &amp; Doa (opsional)</label>
                <textarea value={rsvpMessage} onChange={(e) => setRsvpMessage(e.target.value)} placeholder="Tulis ucapan terbaik Anda..." />
              </div>
              <button type="submit" disabled={rsvpStatus === "loading"} className="jv-btn-gold jv-reveal" style={{ marginTop: 16 }}>
                {rsvpStatus === "loading" ? "Mengirim..." : "Konfirmasi Reservasi"}
              </button>
              {rsvpStatus === "error" && <p style={{ color: "#f88", fontSize: 12.5, marginTop: 8, textAlign: "center" }}>Gagal mengirim, coba lagi.</p>}
            </form>
          )}

          {rsvps.filter((r) => r.message).length > 0 && (
            <div style={{ marginTop: 28 }}>
              <div className="jv-kicker jv-reveal">Ucapan &amp; Doa</div>
              {rsvps.filter((r) => r.message).slice(0, 20).map((r) => (
                <div key={r.id} className="jv-wish jv-reveal">
                  <b>{r.name}</b>
                  <p>{r.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ---------- CLOSING ---------- */}
        <section className="jv-section jv-full jv-closing">
          <div className="jv-bouquet jv-reveal">💐</div>
          <div className="jv-kicker jv-reveal">With Love</div>
          <h2 className="jv-script jv-reveal" style={{ fontSize: 42, margin: "14px 0" }}>
            {invitation.groom_name} &amp; {invitation.bride_name}
          </h2>
          <div className="jv-ornament jv-reveal" />
          <p className="jv-copy jv-reveal">
            Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu.
          </p>
        </section>

        <p className="jv-footnote">
          Dibuat dengan ♥ oleh{" "}
          <a href="https://onedigitalsolution.vercel.app" target="_blank" rel="noopener noreferrer" style={{ color: "var(--gold2)" }}>
            ONE DIGITAL SOLUTION
          </a>
        </p>
      </div>

      {/* ---------- BOTTOM NAV ---------- */}
      <nav className="jv-bottom-nav" style={{ gridTemplateColumns: `repeat(${navItems.length}, 1fr)` }}>
        {navItems.map((n) => (
          <a
            key={n.id}
            href={`#${n.id}`}
            className={activeSection === n.id ? "jv-active" : ""}
            onClick={(e) => {
              e.preventDefault();
              document.getElementById(n.id)?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <span>{n.icon}</span>
            {n.label}
          </a>
        ))}
      </nav>

      {/* ---------- LIGHTBOX ---------- */}
      {invitation.gallery.length > 0 && (
        <div className={`jv-lightbox ${lbOpen ? "jv-show" : ""}`} onClick={() => setLbOpen(false)}>
          <div className="jv-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button className="jv-closebox" onClick={() => setLbOpen(false)} aria-label="Tutup">×</button>
            {invitation.gallery.length > 1 && (
              <>
                <button className="jv-lb-nav jv-lb-prev" onClick={() => navLightbox(-1)} aria-label="Sebelumnya">‹</button>
                <button className="jv-lb-nav jv-lb-next" onClick={() => navLightbox(1)} aria-label="Berikutnya">›</button>
              </>
            )}
            <div className="jv-lb-img-wrap">
              <div key={lbIndex} className="jv-lb-fade">
                <Image src={invitation.gallery[lbIndex]} alt="" fill sizes="400px" style={{ objectFit: "contain" }} />
              </div>
            </div>
            {invitation.gallery.length > 1 && (
              <div className="jv-lb-dots">
                {invitation.gallery.map((_, i) => (
                  <span key={i} className={i === lbIndex ? "jv-dot-active" : ""} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {toast && <div className="jv-toast jv-show">{toast}</div>}
    </div>
  );
}
