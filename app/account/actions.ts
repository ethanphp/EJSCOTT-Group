"use server";

import { redirect } from "next/navigation";
import {
  LOGIN_LINK_MINUTES,
  endCustomerSession,
  randomNonce,
  signToken,
  startCustomerSession,
  verifyToken,
} from "@/lib/auth";
import { isEmail } from "@/lib/leads";
import { APP_URL, sendLoginLink } from "@/lib/portal-email";
import { findCustomersByEmail, stripe } from "@/lib/stripe";

export type LoginState = { status: "idle" | "sent" | "error"; message?: string };

// The nonce lives on the customer in Stripe, so each link works once: logging in
// clears it, and asking for a new link replaces it.
const NONCE_KEY = "portal_login_nonce";
const SENT_AT_KEY = "portal_login_sent_at";
const RESEND_WAIT_SECONDS = 60;

type LoginToken = { kind: "login"; exp: number; cids: string[]; nonce: string };

export async function requestLoginLink(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().slice(0, 200);
  if (!isEmail(email)) {
    return { status: "error", message: "Please enter the email address your invoices go to." };
  }

  // Always answer the same way, so this form can't be used to find out who's a client.
  const sent: LoginState = { status: "sent" };

  try {
    const customers = await findCustomersByEmail(email);
    if (customers.length === 0) return sent;

    const primary = customers[0];
    const lastSent = Number(primary.metadata?.[SENT_AT_KEY] ?? 0);
    if (Date.now() / 1000 - lastSent < RESEND_WAIT_SECONDS) return sent;

    const nonce = randomNonce();
    await stripe().customers.update(primary.id, {
      metadata: { [NONCE_KEY]: nonce, [SENT_AT_KEY]: String(Math.floor(Date.now() / 1000)) },
    });

    const token = signToken({
      kind: "login",
      cids: customers.map((c) => c.id),
      nonce,
      exp: Date.now() + LOGIN_LINK_MINUTES * 60 * 1000,
    });
    const link = `${APP_URL}/account/verify?token=${encodeURIComponent(token)}`;

    const ok = await sendLoginLink(primary.email ?? email, primary.name ?? null, link);
    if (!ok) {
      return { status: "error", message: "Sorry, we couldn't send the email just now." };
    }
    return sent;
  } catch (error) {
    console.error("Login link request failed", error);
    return { status: "error", message: "Sorry, something went wrong on our side." };
  }
}

/**
 * Runs when the customer presses "Log in" on the verify page. It's a POST rather
 * than happening on page load, because email virus scanners open links in emails
 * and would otherwise use up the one-time link before the customer gets to it.
 */
export async function completeLogin(formData: FormData) {
  const token = verifyToken<LoginToken>(String(formData.get("token") ?? ""), "login");
  if (!token || !Array.isArray(token.cids) || token.cids.length === 0 || !token.nonce) {
    redirect("/account/login?error=expired");
  }

  let ok = false;
  try {
    const primary = await stripe().customers.retrieve(token.cids[0]);
    if (!primary.deleted && primary.metadata?.[NONCE_KEY] === token.nonce) {
      await stripe().customers.update(primary.id, { metadata: { [NONCE_KEY]: "" } });
      ok = true;
    }
  } catch (error) {
    console.error("Login verify failed", error);
  }

  if (!ok) redirect("/account/login?error=expired");
  await startCustomerSession(token.cids);
  redirect("/account");
}

export async function logout() {
  await endCustomerSession();
  redirect("/account/login");
}
