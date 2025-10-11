import "./Auth.css";
import { type SupabaseClient } from "@supabase/supabase-js";
import { useState, type FormEvent } from "react";

type AuthProps = {
    supabase: SupabaseClient;
};

export default function Auth({ supabase }: AuthProps) {
    const [mode, setMode] = useState<"SIGN_IN" | "SIGN_UP">("SIGN_IN");
    const [password, setPassword] = useState("");
    const [retypedPassword, setRetypedPassword] = useState("");
    const [email, setEmail] = useState("");

    const changeMode = () =>
        setMode(mode === "SIGN_IN" ? "SIGN_UP" : "SIGN_IN");

    const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (mode === "SIGN_IN") {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email,
                password: password,
            });

            console.log(data);
            if (error) throw error;
        } else {
            const { data, error } = await supabase.auth.signUp({
                email: email,
                password: password,
            });

            console.log(data);
            if (error) throw error;
        }
    };

    return (
        <div>
            <form onSubmit={onSubmit}>
                <label htmlFor="email">Email</label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <label htmlFor="password">Password</label>
                <input
                    type="password"
                    id="password"
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                {mode === "SIGN_UP" && (
                    <>
                        <label htmlFor="retyped-password">
                            Confirm Password
                        </label>
                        <input
                            type="password"
                            id="retyped-password"
                            name="retyped-password"
                            value={retypedPassword}
                            onChange={(e) => setRetypedPassword(e.target.value)}
                        />
                    </>
                )}
                <span className="change-mode" onClick={changeMode}>
                    {mode === "SIGN_IN" ? "Sign Up" : "Back to Sign In"}
                </span>
                <input
                    type="submit"
                    value={mode === "SIGN_IN" ? "Sign In" : "Sign Up"}
                    disabled={
                        mode === "SIGN_UP" && password !== retypedPassword
                    }
                />
            </form>
        </div>
    );
}
