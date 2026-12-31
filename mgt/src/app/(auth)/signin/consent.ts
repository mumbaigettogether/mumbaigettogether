"use server";

import { prepareConsent } from "@/lib/google-consent";

export async function prepareGoogleSignIn(version: string) {
  await prepareConsent(version);
}
