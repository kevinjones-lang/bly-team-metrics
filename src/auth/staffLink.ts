export const NOT_ON_LIST = "That email is not on the access list. Ask Kevin if you need access.";
export const CHECK_FAILED = "Could not check the access list. Try again in a moment.";
export const SEND_FAILED = "Couldn't send a sign-in email. Ask Kevin if you need access.";

export type StaffLinkGate = "allow" | "deny" | "error";

/** Only a boolean true from the staff-email check may send a link. Any error or other value stays closed. */
export function staffLinkGate(data: unknown, failed: boolean): StaffLinkGate {
  if (failed) return "error";
  if (data === true) return "allow";
  return "deny";
}
