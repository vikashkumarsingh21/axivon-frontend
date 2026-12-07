"use client";

import React from "react";
import { performClientLogout } from "@/lib/auth/logout";

interface SignOutFormProps {
  className?: string;
  redirectTo?: string;
  children: React.ReactNode;
}

export function SignOutForm({
  className,
  redirectTo = "/login?logout=1",
  children,
}: SignOutFormProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void performClientLogout(redirectTo);
      }}
      className={className}
    >
      {children}
    </form>
  );
}
