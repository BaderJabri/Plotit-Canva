import React, { createContext, useState } from "react";
import { GmailUserType, CanvaUserType } from "../types";

type UserContextType = {
  user: GmailUserType | CanvaUserType | null;
  setUser: React.Dispatch<
    React.SetStateAction<GmailUserType | CanvaUserType | null>
  >;
  canvaId: string | null;
  setCanvaId: React.Dispatch<React.SetStateAction<string | null>>;
  userSignInWithGoogle: boolean;
  setUserSignInWithGoogle: React.Dispatch<React.SetStateAction<boolean>>;
};

// Create the user context with a default value
export const UserContext = createContext<UserContextType>({
  user: null,
  setUser: () => {},
  canvaId: null,
  setCanvaId: () => {},
  userSignInWithGoogle: false,
  setUserSignInWithGoogle: () => {},
});

// User context provider component
export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [canvaId, setCanvaId] = useState<string | null>(null);
  const [userSignInWithGoogle, setUserSignInWithGoogle] = useState(false);

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        canvaId,
        setCanvaId,
        userSignInWithGoogle,
        setUserSignInWithGoogle,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};
