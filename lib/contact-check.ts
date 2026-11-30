// Checks the "Email or phone" answer. Shared by the form (instant feedback) and
// the API (so a bad value can't slip through), so keep it free of server code.

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

/**
 * UK numbers or any international number starting with +. UK mobiles (07...)
 * must have all 11 digits; some landlines have 10.
 */
export function isPhone(value: string) {
  const digits = value.replace(/[\s\-().]/g, "").replace(/^(?:\+44|0044)/, "0");
  if (/^07/.test(digits)) return /^07\d{9}$/.test(digits);
  return /^0[1-9]\d{8,9}$/.test(digits) || /^\+(?!44)\d{8,15}$/.test(digits);
}

// Common slips in the big email providers' addresses.
const domainTypos: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.co.uk": "gmail.com",
  "gmail.con": "gmail.com",
  "hotmial.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "hotmal.co.uk": "hotmail.co.uk",
  "hotmail.co": "hotmail.co.uk",
  "outlok.com": "outlook.com",
  "outlook.con": "outlook.com",
  "yahoo.con": "yahoo.com",
  "yaho.com": "yahoo.com",
  "yahoo.co": "yahoo.co.uk",
  "icloud.con": "icloud.com",
  "iclod.com": "icloud.com",
  "btinternet.con": "btinternet.com",
};

/** The message to show, or null if it looks like an email or phone number I can reply to. */
export function contactProblem(value: string) {
  const v = value.trim();
  if (v.includes("@")) {
    return isEmail(v) ? null : "That email address doesn't look quite right. Please check it.";
  }
  return isPhone(v)
    ? null
    : "Please enter an email address, or a phone number with all its digits, like 07123 456789.";
}

/** The corrected address if the domain looks like a slip (gmial.com), otherwise null. */
export function emailTypoFix(value: string) {
  const v = value.trim();
  if (!isEmail(v)) return null;
  const at = v.lastIndexOf("@");
  const fix = domainTypos[v.slice(at + 1).toLowerCase()];
  return fix ? `${v.slice(0, at)}@${fix}` : null;
}
