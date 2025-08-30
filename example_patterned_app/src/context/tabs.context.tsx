import React, { createContext, useState } from "react";

type Tabs = "generate" | "gallery" | "create" | "Styles";

interface TabsProps {
  active: Tabs;
  setActive: React.Dispatch<React.SetStateAction<Tabs>>;
  showError: boolean;
  setShowError: React.Dispatch<React.SetStateAction<boolean>>;
  errMsgHeader: any;
  setErrMsgHeader: React.Dispatch<React.SetStateAction<any>>;
  errMsgBody: any;
  setErrMsgBody: React.Dispatch<React.SetStateAction<any>>;
}

export const TabsContext = createContext<TabsProps>({
  active: "generate",
  setActive: () => {},
  setShowError: () => {},
  showError: false,
  errMsgHeader: "",
  setErrMsgHeader: () => {},
  errMsgBody: "",
  setErrMsgBody: () => {},
});

export const TabsProvider = ({ children }) => {
  const [active, setActive] = useState<TabsProps["active"]>("generate");
  const [showError, setShowError] = useState(false);
  const [errMsgBody, setErrMsgBody] = useState("");
  const [errMsgHeader, setErrMsgHeader] = useState("");

  return (
    <TabsContext.Provider
      value={{
        active,
        setActive,
        showError,
        setShowError,
        errMsgBody,
        errMsgHeader,
        setErrMsgBody,
        setErrMsgHeader,
      }}
    >
      {children}
    </TabsContext.Provider>
  );
};
