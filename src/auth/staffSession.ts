import { supabase } from "../sb";

export type StaffGate = "staff" | "restricted" | "error";

/** Staff stay on is_staff(). An unclaimed active staff row can still attach when the confirmed email matches. Earlier Slack or Google sessions keep working until they expire. */
export async function resolveStaff(): Promise<StaffGate> {
  const first = await supabase.rpc("is_staff");
  if (first.error) return "error";
  if (first.data === true) return "staff";
  const linked = await supabase.rpc("link_staff_identity");
  if (linked.error || linked.data !== true) return "restricted";
  return "staff";
}
