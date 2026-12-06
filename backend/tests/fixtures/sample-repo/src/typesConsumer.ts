import type { UserProfile } from "./types";
import { type Role, StatusConfig, UnusedTypeVal } from "./types";

export const activeMode: StatusConfig.Mode = "active";

export function describeUser(user: UserProfile, role: Role): string {
  return `${user}:${role}`;
}
