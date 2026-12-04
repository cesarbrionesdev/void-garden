import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "./server";

export type AdminSession = {
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
  user: {
    id: string;
    email?: string;
  };
};

async function getSession() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { supabase, user: null, role: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  return { supabase, user, role: profile?.role ?? null };
}

export async function requireAdminUser(): Promise<AdminSession> {
  const { supabase, user, role } = await getSession();

  if (!user) {
    redirect("/admin/login");
  }

  if (role !== "admin") {
    redirect("/admin/login?error=forbidden");
  }

  return {
    supabase,
    user: {
      id: user.id,
      email: user.email,
    },
  };
}

export async function requireAdminAction(): Promise<AdminSession> {
  const { supabase, user, role } = await getSession();

  if (!user) {
    throw new Error("No hay una sesión activa.");
  }

  if (role !== "admin") {
    throw new Error("Tu cuenta no tiene permisos de administración.");
  }

  return {
    supabase,
    user: {
      id: user.id,
      email: user.email,
    },
  };
}
