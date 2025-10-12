import "./Auth.css";
import { type SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
    ToastContainer,
    toast,
    Bounce,
    type CloseButtonProps,
} from "react-toastify";

type AuthProps = {
    supabase: SupabaseClient;
};

export default function Auth({ supabase }: AuthProps) {
    const [mode, setMode] = useState<"SIGN_IN" | "SIGN_UP">("SIGN_IN");
    const [password, setPassword] = useState("");
    const [retypedPassword, setRetypedPassword] = useState("");
    const [email, setEmail] = useState("");

    const [formError, setFormError] = useState(true);
    const [passwordErrMsg, setPasswordErrMsg] = useState("");
    const [emailErrMsg, setEmailErrMsg] = useState("");

    const passwordRef = useRef<HTMLInputElement>(null);
    const emailRef = useRef<HTMLInputElement>(null);
    const retypedPasswordRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setFormError(
            !emailRef.current?.validity.valid ||
                !passwordRef.current?.validity.valid ||
                (mode === "SIGN_UP" && password !== retypedPassword),
        );
    }, [email, password, retypedPassword, mode]);

    const changeMode = () => {
        setMode(mode === "SIGN_IN" ? "SIGN_UP" : "SIGN_IN");

        setEmail("");
        setPassword("");
        setRetypedPassword("");
    };

    const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (mode === "SIGN_IN") {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email,
                password: password,
            });

            if (error) {
                toast.error(error.message, { className: "toast" });
            }

            console.log(data);
        } else {
            const { data, error } = await supabase.auth.signUp({
                email: email,
                password: password,
            });

            if (error) {
                toast.error(error.message, { className: "toast" });
            } else {
                toast.info(
                    "Successfully signed up. Please check your email to verify.",
                    { className: "toast" },
                );
            }

            console.log(data);
        }
    };

    const emailOnBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        const input = e.currentTarget;
        if (!input.validity.valid) setEmailErrMsg(input.validationMessage);
        else setEmailErrMsg("");
    };

    const passwordOnBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        const input = e.currentTarget;
        if (!input.validity.valid) setPasswordErrMsg(input.validationMessage);
        else setPasswordErrMsg("");
    };

    return (
        <>
            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={true}
                closeButton={false}
                newestOnTop={false}
                closeOnClick={true}
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
                transition={Bounce}
            />
            <div className="auth-container">
                <h1 className="title">tdl</h1>
                <form onSubmit={onSubmit} className="auth">
                    <div className="field">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            required
                            onBlur={emailOnBlur}
                            ref={emailRef}
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setEmailErrMsg("");
                            }}
                        />
                        {emailErrMsg && (
                            <span className="err-msg">{emailErrMsg}</span>
                        )}
                    </div>
                    <div className="field">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            required
                            onBlur={passwordOnBlur}
                            ref={passwordRef}
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                setPasswordErrMsg("");
                            }}
                        />
                        {passwordErrMsg && (
                            <span className="err-msg">{passwordErrMsg}</span>
                        )}
                    </div>
                    {mode === "SIGN_UP" && (
                        <div className="field">
                            <label htmlFor="retyped-password">
                                Confirm Password
                            </label>
                            <input
                                type="password"
                                id="retyped-password"
                                name="retyped-password"
                                required
                                ref={retypedPasswordRef}
                                value={retypedPassword}
                                onChange={(e) =>
                                    setRetypedPassword(e.target.value)
                                }
                            />
                            {password && retypedPassword !== password && (
                                <span className="err-msg">
                                    Passwords don't match.
                                </span>
                            )}
                        </div>
                    )}
                    <input
                        type="submit"
                        value={mode === "SIGN_IN" ? "Sign In" : "Sign Up"}
                        disabled={formError}
                    />
                    <span className="change-mode" onClick={changeMode}>
                        {mode === "SIGN_IN" ? "Sign Up" : "Back to Sign In"}
                    </span>
                </form>
            </div>
        </>
    );
}
