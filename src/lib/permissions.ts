export const PERMISSIONS = [
  {
    key: "sheets.read.own",
    name: "Read own sheets",
    description: "View the signed-in learner's topic sheets, self scores, and the filed weak topic.",
  },
  {
    key: "sheets.write.own",
    name: "Edit own sheets",
    description: "Add, update, and remove the signed-in learner's topic sheets.",
  },
  {
    key: "sheets.read.all",
    name: "Read every sheet",
    description: "View topic sheets for every learner on this install.",
  },
  {
    key: "sheets.write.all",
    name: "Edit every sheet",
    description: "Add, update, and remove topic sheets for any learner.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names and contact details. Staff cannot edit roles.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its sheets. Admins only. Staff actions refuse this.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only. Staff actions refuse this.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the WEAK_TOPIC queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due WEAK_TOPIC jobs and enqueue a sheet.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change install settings, including the topicEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing tiers, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.sheets",
    name: "Export every sheet",
    description: "Download a CSV of every learner's topics and filed names.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["sheets.read.own", "sheets.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}

export function isAdmin(user: { role: string }) {
  return user.role === "ADMIN";
}
