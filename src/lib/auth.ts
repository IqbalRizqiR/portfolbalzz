import { auth } from "@/auth";

export type AdminSessionUser = {
  id: string;
  email: string;
  name: string;
  role: string;
};

export async function getAdminSession(): Promise<AdminSessionUser | null> {
  const session = await auth();
  if (!session?.user) return null;
  const role = (session.user as { role?: string }).role ?? "USER";
  if (role !== "ADMIN") return null;

  return {
    id: session.user.id ?? "",
    email: session.user.email ?? "",
    name: session.user.name ?? "Admin",
    role,
  };
}

export async function requireAdmin(): Promise<AdminSessionUser> {
  const user = await getAdminSession();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}
