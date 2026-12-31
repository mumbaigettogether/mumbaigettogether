import { policyVersion } from "@/lib/policies";
import validator from "validator";
import { sendUserOtpVerificationEmail } from "@/controller/email.controller";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const validName = (value: unknown) => typeof value === "string" && value.trim().length >= 2 && value.length <= 20;
  const signup = body?.mode === "signup";
  if (signup && body.policyVersion !== policyVersion) {
    return Response.json({ success: false, message: "Please review and accept the policies before signing up." }, { status: 400 });
  }
  if (!validator.isEmail(email) || (signup && (!validName(body.firstName) || !validName(body.lastName)))) {
    return Response.json({ success: false, message: "Check your email and name." }, { status: 400 });
  }
  try {
    const status = await sendUserOtpVerificationEmail(email, signup
      ? { firstName: body.firstName, lastName: body.lastName, policyVersion } : undefined, body.mode === "admin");
    const message = status === 429 ? "Please wait before requesting another code."
      : status === 409 ? "This account already exists. Please log in." : "Code sent.";
    return Response.json({ success: status === 200, message }, { status });
  } catch (error) {
    console.error("OTP delivery failed", error instanceof Error ? error.name : "Unknown error");
    return Response.json({ success: false, message: "Could not send the code. Please try again." }, { status: 503 });
  }
}
