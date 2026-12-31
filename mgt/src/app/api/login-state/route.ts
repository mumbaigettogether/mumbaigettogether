import { loginState } from "@/lib/login-attempts";

export async function GET(request: Request) {
  const admin = new URL(request.url).searchParams.get("portal") === "admin";
  return Response.json(await loginState(admin, true), { headers: { "Cache-Control": "private, no-store" } });
}
