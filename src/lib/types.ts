export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  notifyOnFiling: boolean;
  role: AppRole;
  permissions: string[];
};

export type FormState = {
  error?: string;
  ok?: string;
};

export type SheetFilters = {
  q: string;
  course: string;
  from: string;
  to: string;
  filed: string;
  ties: string;
  ownerId: string;
};
