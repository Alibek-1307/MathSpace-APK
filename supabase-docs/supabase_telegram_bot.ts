// MathSpace v23 — Supabase Edge Function (24/7 Telegram Bot: Tasdiqlash + To'lov + Muddat + /stats)
// Supabase Dashboard -> Edge Functions -> "telegram-bot"
// Secrets: TELEGRAM_BOT_TOKEN, ADMIN_TELEGRAM_ID, PAYMENT_CARD_NUMBER, PAYMENT_CARD_HOLDER

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const ADMIN_TG_ID = Deno.env.get("ADMIN_TELEGRAM_ID") || "";
const CARD_NUMBER = Deno.env.get("PAYMENT_CARD_NUMBER") || "8600 0000 0000 0000";
const CARD_HOLDER = Deno.env.get("PAYMENT_CARD_HOLDER") || "MathSpace Admin";

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

function escHtml(s: string): string {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function normalizeTg(raw: string): string {
  return String(raw || "")
    .trim()
    .replace(/^https?:\/\/(www\.)?(t\.me|telegram\.me)\//i, "")
    .replace(/^(t\.me|telegram\.me)\//i, "")
    .replace(/^@+/, "")
    .split(/[/?#]/)[0]
    .trim();
}

function formatUzPhone(raw: string): string {
  const cleaned = String(raw || "").trim();
  const digits = cleaned.replace(/\D/g, "");
  if (digits.length === 9) return `+998 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)}`;
  if (digits.length === 12 && digits.startsWith("998")) {
    const d = digits.slice(3);
    return `+998 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 7)} ${d.slice(7, 9)}`;
  }
  return cleaned.startsWith("+") ? cleaned : (cleaned ? `+${cleaned}` : "");
}

function canonicalDigits(raw: string): string {
  const d = String(raw || "").replace(/\D/g, "");
  return d.length === 9 ? "998" + d : d;
}

function formatUzs(n: number): string {
  return String(Number(n) || 0).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so‘m";
}

function formatUzDate(iso: string): string {
  try {
    const d = new Date(iso);
    const pad = (x: number) => String(x).padStart(2, "0");
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
  } catch {
    return iso;
  }
}

function getReqMonths(reqRow: { months?: number; cycle?: string }): number {
  const m = Number(reqRow?.months);
  if (Number.isFinite(m) && m >= 1 && m <= 36) return Math.round(m);
  return reqRow?.cycle === "yearly" ? 12 : 1;
}

async function getActiveSubscription(userId: string) {
  const { data: prof } = await supabase
    .from("profiles")
    .select("plan, plan_expires_at, full_name, email")
    .eq("id", userId)
    .maybeSingle();
  if (!prof) return null;
  const plan = String(prof.plan || "free").toLowerCase();
  if ((plan === "pro" || plan === "premium") && prof.plan_expires_at) {
    const expMs = new Date(prof.plan_expires_at).getTime();
    if (!isNaN(expMs) && expMs > Date.now()) {
      return {
        plan,
        planLabel: plan === "premium" ? "Premium" : "Pro",
        expiresAt: prof.plan_expires_at,
        expiresText: formatUzDate(prof.plan_expires_at),
      };
    }
  }
  return null;
}

async function tgApi(method: string, payload: Record<string, unknown>) {
  if (!BOT_TOKEN) return null;
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json().catch(() => null);
}

async function tgSend(chatId: number | string, text: string, replyMarkup?: Record<string, unknown>) {
  const body: Record<string, unknown> = { chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true };
  if (replyMarkup) body.reply_markup = replyMarkup;
  return tgApi("sendMessage", body);
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("MathSpace v23 Telegram Bot Edge Function OK", { status: 200 });
  try {
    const update = await req.json();

    // =========================================================================
    // A) ADMIN CALLBACK QUERY (✅ Tasdiqlash / ❌ Rad etish)
    // =========================================================================
    if (update?.callback_query) {
      const cq = update.callback_query;
      const dataStr = String(cq.data || "");
      const fromId = String(cq.from?.id || "");
      const msgChatId = cq.message?.chat?.id;
      const msgId = cq.message?.message_id;

      if (ADMIN_TG_ID && fromId !== String(ADMIN_TG_ID)) {
        await tgApi("answerCallbackQuery", { callback_query_id: cq.id, text: "Ruxsat yo‘q.", show_alert: true });
        return new Response("ok");
      }

      if (dataStr.startsWith("pay_approve:") || dataStr.startsWith("pay_reject:")) {
        const isApprove = dataStr.startsWith("pay_approve:");
        const token = dataStr.split(":")[1] || "";
        const { data: reqRow } = await supabase.from("payment_requests").select("*").eq("token", token).maybeSingle();
        if (!reqRow) {
          await tgApi("answerCallbackQuery", { callback_query_id: cq.id, text: "To‘lov so‘rovi topilmadi.", show_alert: true });
          return new Response("ok");
        }
        if (reqRow.status === "approved" || reqRow.status === "rejected") {
          await tgApi("answerCallbackQuery", { callback_query_id: cq.id, text: `Allaqachon ko‘rib chiqilgan (${reqRow.status}).` });
          if (msgChatId && msgId) {
            await tgApi("editMessageReplyMarkup", { chat_id: msgChatId, message_id: msgId, reply_markup: { inline_keyboard: [] } });
          }
          return new Response("ok");
        }

        const now = new Date();
        const planLabel = reqRow.plan === "premium" ? "Premium" : "Pro";
        const months = getReqMonths(reqRow);

        if (isApprove) {
          // Faol obunasi bor foydalanuvchiga qayta tasdiqlanmasligi uchun tekshiruv
          const activeSub = await getActiveSubscription(reqRow.user_id);
          if (activeSub) {
            await supabase.from("payment_requests").update({ status: "rejected", updated_at: now.toISOString() }).eq("token", token);
            await tgApi("answerCallbackQuery", {
              callback_query_id: cq.id,
              text: `⚠️ Foydalanuvchida ${activeSub.planLabel} (${activeSub.expiresText} gacha) allaqachon faol!`,
              show_alert: true,
            });
            if (msgChatId && msgId) {
              await tgApi("editMessageReplyMarkup", { chat_id: msgChatId, message_id: msgId, reply_markup: { inline_keyboard: [] } });
              await tgSend(msgChatId, `⚠️ <b>BEKOR QILINDI:</b> Foydalanuvchida <b>${activeSub.planLabel}</b> obunasi (${activeSub.expiresText} gacha) allaqachon faol.`);
            }
            return new Response("ok");
          }

          // Atomik yangilash — 2 marta bosilsa ham faqat 1 marta tasdiqlanadi
          const { data: updatedRows } = await supabase
            .from("payment_requests")
            .update({ status: "approved", approved_at: now.toISOString(), updated_at: now.toISOString() })
            .eq("token", token)
            .in("status", ["pending", "awaiting_admin"])
            .select("token");

          if (!updatedRows || updatedRows.length === 0) {
            await tgApi("answerCallbackQuery", { callback_query_id: cq.id, text: "Allaqachon ko‘rib chiqilgan." });
            return new Response("ok");
          }

          const days = months === 12 ? 365 : months * 30;
          const expiresAt = new Date(now.getTime() + days * 24 * 60 * 60 * 1000).toISOString();
          await supabase.from("profiles").update({
            plan: reqRow.plan,
            plan_expires_at: expiresAt,
            updated_at: now.toISOString(),
          }).eq("id", reqRow.user_id);

          if (reqRow.tg_chat_id) {
            const extraNote = reqRow.plan === "premium"
              ? "\n✨ Pro va Premium imkoniyatlari hamda sovg‘a «Kitoblar» bo‘limi to‘liq ochildi!"
              : "";
            await tgSend(
              reqRow.tg_chat_id,
              `🎉 <b>Tabriklaymiz! To‘lovingiz tasdiqlandi.</b>\n\n` +
                `💎 Tarif: <b>MathSpace ${planLabel}</b>\n` +
                `⏳ Muddat: <b>${months} oy</b> (${formatUzDate(expiresAt)} gacha)${extraNote}\n\n` +
                `MathSpace ilovasiga qayting — tarifingiz avtomatik faollashdi!`,
            );
          }

          await tgApi("answerCallbackQuery", { callback_query_id: cq.id, text: `✅ ${planLabel} (${months} oy) faollashtirildi!` });
          if (msgChatId && msgId) {
            await tgApi("editMessageReplyMarkup", { chat_id: msgChatId, message_id: msgId, reply_markup: { inline_keyboard: [] } });
            await tgSend(msgChatId, `✅ <b>TASDIQLANDI:</b> <code>${escHtml(token)}</code> → <b>${planLabel}</b> (${months} oy / ${formatUzDate(expiresAt)} gacha).`);
          }
        } else {
          await supabase.from("payment_requests").update({ status: "rejected", updated_at: now.toISOString() }).eq("token", token);
          if (reqRow.tg_chat_id) {
            await tgSend(reqRow.tg_chat_id, `❌ <b>To‘lov cheki rad etildi.</b>\n\nTo‘g‘ri chekni qayta yuboring yoki admin bilan bog‘laning.`);
          }
          await tgApi("answerCallbackQuery", { callback_query_id: cq.id, text: "❌ To‘lov rad etildi." });
          if (msgChatId && msgId) {
            await tgApi("editMessageReplyMarkup", { chat_id: msgChatId, message_id: msgId, reply_markup: { inline_keyboard: [] } });
            await tgSend(msgChatId, `❌ <b>RAD ETILDI:</b> <code>${escHtml(token)}</code>`);
          }
        }
      }
      return new Response("ok");
    }

    // =========================================================================
    // B) INCOMING MESSAGES
    // =========================================================================
    const msg = update?.message;
    if (!msg || !msg.chat?.id) return new Response("ok");
    const chatId = msg.chat.id;
    const chatKey = String(chatId);
    const fromUser = msg.from || {};
    const firstName = escHtml(fromUser.first_name || "Foydalanuvchi");
    const actualUsername = normalizeTg(fromUser.username || "");

    // 1) PHOTO OR DOCUMENT (PAYMENT RECEIPT)
    if (msg.photo || msg.document) {
      const { data: payRows } = await supabase
        .from("payment_requests")
        .select("*")
        .eq("tg_chat_id", chatKey)
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(1);
      const payReq = payRows && payRows[0];
      if (payReq) {
        const activeSub = await getActiveSubscription(payReq.user_id);
        if (activeSub) {
          await supabase.from("payment_requests").update({ status: "rejected", updated_at: new Date().toISOString() }).eq("token", payReq.token);
          await tgSend(chatId, `ℹ️ Sizda <b>MathSpace ${activeSub.planLabel}</b> obunasi allaqachon faol (${activeSub.expiresText} gacha). Obuna tugamaguncha qayta to‘lov qilish shart emas.`);
          return new Response("ok");
        }

        const fileId = msg.photo ? msg.photo[msg.photo.length - 1].file_id : msg.document.file_id;
        const isDoc = Boolean(!msg.photo && msg.document);
        await supabase.from("payment_requests").update({
          status: "awaiting_admin",
          receipt_file_id: fileId,
          tg_username: actualUsername,
          updated_at: new Date().toISOString(),
        }).eq("token", payReq.token);

        const { data: prof } = await supabase.from("profiles").select("full_name, email, phone").eq("id", payReq.user_id).maybeSingle();
        const planLabel = payReq.plan === "premium" ? "👑 PREMIUM" : "⚡ PRO";
        const months = getReqMonths(payReq);

        await tgSend(
          chatId,
          `✅ <b>Chekingiz qabul qilindi!</b>\n\n` +
            `Admin tekshirib tasdiqlashi bilan <b>MathSpace ${payReq.plan === "premium" ? "Premium" : "Pro"} (${months} oy)</b> tarifingiz avtomatik faollashadi. Iltimos, qayta chek yubormang.`,
        );

        if (ADMIN_TG_ID) {
          const caption =
            `💳 <b>YANGI TO‘LOV CHEKI</b>\n\n` +
            `💎 Tarif: <b>${planLabel}</b> (${months} oy)\n` +
            `💰 Summa: <b>${formatUzs(payReq.amount_uzs)}</b>\n` +
            `👤 Foydalanuvchi: <b>${escHtml(prof?.full_name || firstName)}</b>\n` +
            `📧 Email: <code>${escHtml(prof?.email || "-")}</code>\n` +
            `📱 Telegram: ${actualUsername ? "@" + escHtml(actualUsername) : `ID: ${chatKey}`}\n` +
            `🔑 Token: <code>${escHtml(payReq.token)}</code>`;
          const replyMarkup = {
            inline_keyboard: [[
              { text: "✅ Tasdiqlash", callback_data: `pay_approve:${payReq.token}` },
              { text: "❌ Rad etish", callback_data: `pay_reject:${payReq.token}` },
            ]],
          };
          if (isDoc) await tgApi("sendDocument", { chat_id: ADMIN_TG_ID, document: fileId, caption, parse_mode: "HTML", reply_markup: replyMarkup });
          else await tgApi("sendPhoto", { chat_id: ADMIN_TG_ID, photo: fileId, caption, parse_mode: "HTML", reply_markup: replyMarkup });
        }
        return new Response("ok");
      }

      // Agar allaqachon tekshiruvda bo'lsa, foydalanuvchiga eslatma
      const { data: waitingRows } = await supabase
        .from("payment_requests")
        .select("token")
        .eq("tg_chat_id", chatKey)
        .eq("status", "awaiting_admin")
        .limit(1);
      if (waitingRows && waitingRows.length > 0) {
        await tgSend(chatId, "⏳ Oldingi to‘lov chekingiz allaqachon admin tekshiruvida. Tasdiqlanishini kuting.");
        return new Response("ok");
      }
    }

    // 2) CONTACT SHARED (VERIFICATION)
    if (msg.contact) {
      const { data: rows } = await supabase.from("tg_contact_verifications").select("*").eq("tg_chat_id", chatKey).eq("status", "pending").order("created_at", { ascending: false }).limit(1);
      const session = rows && rows[0];
      if (!session) {
        await tgSend(chatId, "⚠️ Faol tasdiqlash so‘rovi topilmadi. Avval MathSpace saytida <b>«Telegram orqali tasdiqlash»</b> tugmasini bosing.", { remove_keyboard: true });
        return new Response("ok");
      }
      if (msg.contact.user_id && fromUser.id && String(msg.contact.user_id) !== String(fromUser.id)) {
        await supabase.from("tg_contact_verifications").update({ status: "failed", error_message: "Boshqa odamning kontakti yuborildi." }).eq("token", session.token);
        await tgSend(chatId, "❌ Tasdiqlash bekor qilindi. Faqat o‘zingizning telefon raqamingizni yuboring.", { remove_keyboard: true });
        return new Response("ok");
      }
      if (session.expires_at && new Date(session.expires_at).getTime() <= Date.now()) {
        await tgSend(chatId, "⏰ Tasdiqlash muddati tugagan. MathSpace saytidan qaytadan boshlang.", { remove_keyboard: true });
        return new Response("ok");
      }
      const formattedPhone = formatUzPhone(msg.contact.phone_number || "");
      const expectedPhone = String(session.expected_phone || "").trim();
      const expectedTg = normalizeTg(session.expected_tg_username || "");
      const phoneMismatch = Boolean(expectedPhone && canonicalDigits(expectedPhone) !== canonicalDigits(formattedPhone));
      const tgMismatch = Boolean(expectedTg && (!actualUsername || actualUsername.toLowerCase() !== expectedTg.toLowerCase()));
      if (phoneMismatch || tgMismatch) {
        const reasons: string[] = [];
        if (phoneMismatch) reasons.push(`kiritilgan telefon raqam (${expectedPhone}) mos kelmadi`);
        if (tgMismatch) reasons.push(`kiritilgan @${expectedTg} mos kelmadi`);
        await supabase.from("tg_contact_verifications").update({ status: "failed", error_message: `Tasdiqlanmadi: ${reasons.join("; ")}.` }).eq("token", session.token);
        await tgSend(chatId, `❌ Tasdiqlanmadi: ${escHtml(reasons.join("; "))}.`, { remove_keyboard: true });
        return new Response("ok");
      }
      const nowIso = new Date().toISOString();
      await supabase.from("tg_contact_verifications").update({ status: "verified", phone: formattedPhone, tg_username: actualUsername, verified_at: nowIso }).eq("token", session.token);
      await supabase.from("profiles").update({ phone: formattedPhone, phone_verified: true, phone_verified_at: nowIso, tg_username: actualUsername, tg_verified: Boolean(actualUsername), tg_chat_id: chatKey, updated_at: nowIso }).eq("id", session.user_id);
      await tgSend(chatId, `✅ <b>Muvaffaqiyatli tasdiqlandi!</b>\n\n📱 Telefon: <code>${escHtml(formattedPhone)}</code>\n${actualUsername ? `✈️ Telegram: @${escHtml(actualUsername)}\n` : ""}MathSpace sahifasiga qayting.`, { remove_keyboard: true });
      return new Response("ok");
    }

    const text = String(msg.text || "").trim();

    // 3) /stats — Faqat admin uchun statistika
    if (text === "/stats" || text.startsWith("/stats@")) {
      if (ADMIN_TG_ID && chatKey !== String(ADMIN_TG_ID)) {
        await tgSend(chatId, "⛔ Bu buyruq faqat admin uchun.");
        return new Response("ok");
      }

      const now = new Date();
      const uzNow = new Date(now.getTime() + 5 * 60 * 60 * 1000);
      const todayIso = new Date(Date.UTC(uzNow.getUTCFullYear(), uzNow.getUTCMonth(), uzNow.getUTCDate()) - 5 * 60 * 60 * 1000).toISOString();
      const weekIso = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

      const [
        totalUsersRes,
        todayUsersRes,
        proUsersRes,
        premUsersRes,
        pendingPayRes,
        totalVisitsRes,
        todayVisitsRes,
        weekVisitsRes,
      ] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", todayIso),
        supabase.from("profiles").select("id", { count: "exact", head: true }).eq("plan", "pro"),
        supabase.from("profiles").select("id", { count: "exact", head: true }).eq("plan", "premium"),
        supabase.from("payment_requests").select("token", { count: "exact", head: true }).eq("status", "awaiting_admin"),
        supabase.from("app_visits").select("id", { count: "exact", head: true }),
        supabase.from("app_visits").select("visitor_id, platform").gte("visited_at", todayIso),
        supabase.from("app_visits").select("visitor_id, platform").gte("visited_at", weekIso),
      ]);

      const calcStats = (rows: Array<{ visitor_id: string; platform: string }> | null) => {
        const list = rows || [];
        const uniq = new Set(list.map((r) => r.visitor_id));
        const byPlat = { web: new Set<string>(), apk: new Set<string>(), desktop: new Set<string>() };
        for (const r of list) {
          if (r.platform === "web") byPlat.web.add(r.visitor_id);
          else if (r.platform === "apk") byPlat.apk.add(r.visitor_id);
          else if (r.platform === "desktop") byPlat.desktop.add(r.visitor_id);
        }
        return { sessions: list.length, unique: uniq.size, web: byPlat.web.size, apk: byPlat.apk.size, desktop: byPlat.desktop.size };
      };

      const today = calcStats(todayVisitsRes.data);
      const week = calcStats(weekVisitsRes.data);

      const report =
        `📊 <b>MATHSPACE STATISTIKASI</b>\n\n` +
        `👥 <b>Foydalanuvchilar (hisoblar):</b>\n` +
        `• Jami ro‘yxatdan o‘tgan: <b>${totalUsersRes.count || 0}</b>\n` +
        `• Bugun qo‘shilgan: <b>+${todayUsersRes.count || 0}</b>\n` +
        `• ⚡ Pro obunachilar: <b>${proUsersRes.count || 0}</b>\n` +
        `• 👑 Premium obunachilar: <b>${premUsersRes.count || 0}</b>\n` +
        `• 💳 Tekshiruvdagi cheklar: <b>${pendingPayRes.count || 0}</b>\n\n` +
        `👀 <b>Bugungi tashriflar:</b>\n` +
        `• Noyob qurilmalar: <b>${today.unique}</b> (${today.sessions} ta kirish)\n` +
        `• 🌐 Web: <b>${today.web}</b> | 📱 APK: <b>${today.apk}</b> | 💻 Desktop: <b>${today.desktop}</b>\n\n` +
        `📅 <b>Oxirgi 7 kun:</b>\n` +
        `• Noyob qurilmalar: <b>${week.unique}</b> (${week.sessions} ta kirish)\n` +
        `• 🌐 Web: <b>${week.web}</b> | 📱 APK: <b>${week.apk}</b> | 💻 Desktop: <b>${week.desktop}</b>\n\n` +
        `📈 Jami barcha kirishlar: <b>${totalVisitsRes.count || 0}</b>`;

      await tgSend(chatId, report);
      return new Response("ok");
    }

    // 4) /start COMMANDS
    if (text.startsWith("/start")) {
      const param = (text.split(/\s+/)[1] || "").trim();
      if (param.startsWith("pay_")) {
        const payToken = param.slice(4);
        const { data: payReq } = await supabase.from("payment_requests").select("*").eq("token", payToken).maybeSingle();
        if (!payReq) { await tgSend(chatId, "❌ To‘lov so‘rovi topilmadi. MathSpace ilovasidan qaytadan boshlang."); return new Response("ok"); }
        if (payReq.status === "approved") { await tgSend(chatId, "✅ Bu to‘lov allaqachon tasdiqlangan!"); return new Response("ok"); }
        if (payReq.status === "awaiting_admin") { await tgSend(chatId, "⏳ Bu to‘lov cheki allaqachon admin tekshiruvida. Tasdiqlanishini kuting."); return new Response("ok"); }
        if (payReq.status === "rejected") { await tgSend(chatId, "❌ Bu to‘lov so‘rovi yopilgan. Zarur bo‘lsa ilovadan yangi so‘rov yarating."); return new Response("ok"); }

        // Faol obunasi bor foydalanuvchini bloklash
        const activeSub = await getActiveSubscription(payReq.user_id);
        if (activeSub) {
          await supabase.from("payment_requests").update({ status: "rejected", updated_at: new Date().toISOString() }).eq("token", payToken);
          await tgSend(
            chatId,
            `🔒 Sizda <b>MathSpace ${activeSub.planLabel}</b> obunasi allaqachon faol (<b>${activeSub.expiresText}</b> gacha).\n\n` +
              `Joriy obunangiz tugamaguncha qayta to‘lov qilish yoki boshqa tarifga o‘tish mumkin emas.`,
          );
          return new Response("ok");
        }

        await supabase.from("payment_requests").update({
          tg_chat_id: chatKey,
          tg_username: actualUsername,
          status: "pending",
          updated_at: new Date().toISOString(),
        }).eq("token", payToken);

        const planLabel = payReq.plan === "premium" ? "👑 MathSpace Premium" : "⚡ MathSpace Pro";
        const months = getReqMonths(payReq);
        await tgSend(
          chatId,
          `👋 Salom, <b>${firstName}</b>!\n\n` +
            `💎 Tanlangan tarif: <b>${planLabel}</b>\n` +
            `⏳ Obuna muddati: <b>${months} oy</b>\n` +
            `💰 To‘lov summasi: <b>${formatUzs(payReq.amount_uzs)}</b>\n\n` +
            `💳 <b>To‘lov rekvizitlari:</b>\n` +
            `Karta: <code>${escHtml(CARD_NUMBER)}</code>\n` +
            `Egasi: <b>${escHtml(CARD_HOLDER)}</b>\n\n` +
            `📸 <b>Keyingi qadam:</b> Summani o‘tkazing va <b>to‘lov cheki rasmini</b> shu yerga yuboring.`,
        );
        return new Response("ok");
      }
      if (param) {
        const { data: session } = await supabase.from("tg_contact_verifications").select("*").eq("token", param).maybeSingle();
        if (!session || session.status !== "pending") { await tgSend(chatId, "⚠️ Havola eskirgan yoki ishlatilgan. MathSpace profilidan qaytadan urining."); return new Response("ok"); }
        await supabase.from("tg_contact_verifications").update({ tg_chat_id: chatKey }).eq("token", param);
        await tgSend(chatId, `👋 Salom, <b>${firstName}</b>!\n\nTelefon raqamingizni tasdiqlash uchun pastdagi tugmani bosing:`, { keyboard: [[{ text: "📱 Telefon raqamimni yuborish", request_contact: true }]], resize_keyboard: true, one_time_keyboard: true });
        return new Response("ok");
      }
      await tgSend(chatId, `👋 Assalomu alaykum, <b>${firstName}</b>!\n\nBu <b>MathSpace</b> rasmiy boti. Tarif sotib olish yoki profilni tasdiqlash uchun MathSpace ilovasidagi tugmani bosing.`);
      return new Response("ok");
    }

    await tgSend(chatId, "ℹ️ To‘lov qilgan bo‘lsangiz, iltimos chekning <b>rasmini (skrinshotini)</b> yuboring.");
    return new Response("ok");
  } catch (err) {
    console.error("Bot error:", err);
    return new Response("ok");
  }
});
