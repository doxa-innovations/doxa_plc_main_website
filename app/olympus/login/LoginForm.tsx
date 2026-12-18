"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { loginAction, type LoginState } from "../actions";
import { Busy } from "../(panel)/_components/controls";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  return (
    <form action={action} className="space-y-5">
      <div className="o-field">
        <label htmlFor="email">Email</label>
        <input
          className="o-input"
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          spellCheck={false}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!state.error}
        />
      </div>
      <div className="o-field">
        <label htmlFor="password">Password</label>
        <div className="relative">
          <input
            className="o-input"
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            required
            aria-invalid={!!state.error}
            aria-describedby={state.error ? "login-error" : undefined}
          />
          <button
            type="button"
            className="o-icon"
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible((v) => !v)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </div>
        {state.error && (
          <p id="login-error" role="alert" className="o-error text-sm">
            {state.error}
          </p>
        )}
      </div>
      <button type="submit" disabled={pending} className="o-btn primary w-full">
        {pending && <Busy />}Sign in
      </button>
    </form>
  );
}
