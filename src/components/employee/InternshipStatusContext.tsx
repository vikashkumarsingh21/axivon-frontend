"use client";

import React, { createContext, useContext } from "react";

interface InternshipStatusContextValue {
  isInternshipCompleted: boolean;
}

const InternshipStatusContext = createContext<InternshipStatusContextValue>({
  isInternshipCompleted: false,
});

export function InternshipStatusProvider({
  isInternshipCompleted,
  children,
}: {
  isInternshipCompleted: boolean;
  children: React.ReactNode;
}) {
  return (
    <InternshipStatusContext.Provider value={{ isInternshipCompleted }}>
      {children}
    </InternshipStatusContext.Provider>
  );
}

export function useInternshipStatus(): InternshipStatusContextValue {
  return useContext(InternshipStatusContext);
}
