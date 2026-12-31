import { brand, siteUrl } from "@/lib/metadata";
import { personalize } from "@/lib/marketing";

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

export function marketingEmail(subject: string, message: string, name: string, promotional: boolean) {
  const title = personalize(subject, name).replace(/[\r\n]+/g, " ");
  const body = personalize(message, name);
  const footer = promotional ? "You opted in to Mumbai Get Together promotions." : "You’re receiving this update as a Mumbai Get Together member.";
  const preferences = siteUrl + "/profile?tab=account";
  const events = siteUrl + "/events";
  return {
    subject: title,
    text: body + "\n\n" + brand + "\n" + (promotional ? "Explore events — " + events + "\n" : "") +
      footer + "\nManage email preferences — " + preferences,
    html: `<!doctype html><html lang="en"><body style="margin:0;background:#090909;font-family:Arial,sans-serif">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 12px">
      <table role="presentation" width="100%" style="max-width:560px;background:#171717;border-radius:20px;border:1px solid #313131">
      <tr><td style="padding:32px;color:#f8f8f8">
        <div style="font-size:12px;letter-spacing:2px;font-weight:bold;color:#ff993d">MUMBAI GET TOGETHER</div>
        <h1 style="font-size:24px;line-height:32px;margin:22px 0;overflow-wrap:anywhere">${escapeHtml(title)}</h1>
        <div style="font-size:16px;line-height:26px;color:#e0e0e0;overflow-wrap:anywhere">${escapeHtml(body).replace(/\r?\n/g, "<br>")}</div>
        ${promotional ? '<a href="' + events + '" style="display:inline-block;background:#ff800a;color:#111;padding:14px 22px;margin-top:24px;border-radius:28px;text-decoration:none;font-weight:bold">Explore events</a>' : ""}
        <p style="border-top:1px solid #363636;padding-top:20px;margin:28px 0 0;color:#aaa;font-size:12px;line-height:20px">
          ${footer}<br><a style="color:#ffb36c" href="${preferences}">Manage email preferences</a>
          &nbsp; · &nbsp; <a style="color:#ffb36c" href="${siteUrl}/contact">Contact us</a></p>
      </td></tr></table></td></tr></table></body></html>`,
  };
}
