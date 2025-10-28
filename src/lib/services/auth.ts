"use client";

import { supabase } from "@/lib/supabaseClient";

export async function getAuthUser() {
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    return data.user ?? null;
}
