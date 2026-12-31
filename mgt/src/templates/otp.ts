export function otpEmail(code: string, signup: boolean, admin = false) {
  const heading = admin ? "Admin sign-in code" : signup ? "Verify your email" : "Your sign-in code";
  const action = admin ? "access the admin dashboard" : signup ? "verify your email address" : "sign in to your account";
  return {
    subject: heading + " | Mumbai Get Together",
    text: `Use ${code} to ${action} on Mumbai Get Together. This code expires in 5 minutes. Never share it. If you didn't request it, ignore this email.`,
    html: `<!doctype html><html lang="en"><body style="margin:0;background:#080808;font-family:Arial,sans-serif">
    <div style="display:none;max-height:0;overflow:hidden">Your one-time code expires in five minutes.</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#080808;padding:36px 14px">
    <tr><td align="center"><table role="presentation" width="100%" style="max-width:480px;background:#161616;border-radius:24px;border:1px solid #303030">
    <tr><td style="padding:36px 26px;color:#fafafa;text-align:center">
    <div style="color:#ff912e;font-size:13px;font-weight:bold;letter-spacing:2px">MUMBAI GET TOGETHER</div>
    <h1 style="font-size:28px;margin:28px 0 12px">${heading}</h1>
    <p style="font-size:16px;line-height:24px;color:#ddd">Enter this code to ${action}.</p>
    <div style="background:#ff800a;color:#100900;border-radius:16px;font:bold 38px monospace;letter-spacing:12px;padding:20px 0 20px 12px;margin:24px 0">${code}</div>
    <p style="font-size:15px">Expires in <strong>5 minutes</strong>. Never share your code.</p>
    <p style="border-top:1px solid #353535;padding-top:22px;margin-top:28px;color:#bcbcbc;font-size:13px;line-height:20px">If you didn’t request this code, you can ignore this email.</p>
    </td></tr></table></td></tr></table></body></html>`,
  };
}
