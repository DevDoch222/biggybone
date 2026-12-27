import "server-only";
import type { Staff } from "./auth";
import { getServiceClient } from "./supabase/service";

/** Records who did what. Never throws: logging must not break the action. */
export async function logActivity(
  staff: Staff,
  action: string,
  entity: string,
  entityId: string | null,
  details: Record<string, unknown> = {},
) {
  const { error } = await getServiceClient().from("activity_log").insert({
    actor_id: staff.id,
    actor_name: staff.name,
    action,
    entity,
    entity_id: entityId,
    details,
  });
  if (error) console.error("activity log failed", error.message);
}
