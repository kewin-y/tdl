import { type SupabaseClient } from "@supabase/supabase-js";
import { useState, type FormEvent } from "react";

type AuthProps = {
    supabase: SupabaseClient;
};

export default function Auth({ supabase }: AuthProps) {

    const onLogin = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);

        const email = formData.get("email") as string;
        const password = formData.get("password") as string;

        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
        });
    };

    return <div>
        <form onSubmit={onLogin}>
            <label htmlFor="email">Email</label>
            <input type="email" id="email" name="email" />
            <label htmlFor="password">Password</label>
            <input type="password" id="password" name="password" />
            <input type="submit" value="sign in" />
        </form>
    </div>;
}
