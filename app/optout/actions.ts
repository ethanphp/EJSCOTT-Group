"use server";

import { redirect } from "next/navigation";
import { optoutLeadId } from "@/lib/lead-emails";
import { updateLead } from "@/lib/store";

export async function optOut(formData: FormData) {
  const id = optoutLeadId(String(formData.get("t") ?? ""));
  if (!id) redirect("/optout?bad=1");
  await updateLead(id, { optedOut: true });
  redirect("/optout?done=1");
}
