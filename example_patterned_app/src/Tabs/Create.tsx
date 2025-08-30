import React, { useEffect } from "react";
import { AppStateProvider } from "../createTab/hooks/AppContextProvider";
import { Editor } from "../createTab/components/editor";

// import { AppStateProvider, useAppState } from "../hooks/CreateTabState";
// import { Editor } from "../createTabComponents/editor/Editor";
import mixpanel from "../libs/mixpanel";
import { UserContext } from "../context/user.context";

export const Create = () => {
  // const conext = useAppState();
  const { user, canvaId } = React.useContext(UserContext);

  useEffect(() => {
    try {
      const userId = user?.loginMethod === "gmail" ? user.uid : user?.canvaId;

      mixpanel.track("User visits create tab", {
        distinct_id: userId,
        userId: userId,
        canvaUserId: user?.canvaId || canvaId,
      });
    } catch (error) {
      // console.log({ error });
    }
  }, []);

  return (
    // <AppStateProvider value={conext}>
    // <AppStateProvider>
    <div
      style={{
        marginTop: "1rem",
        display: "flex",
        flexDirection: "column",
        width: "98%",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Editor />
    </div>
    // </AppStateProvider>
    // </AppStateProvider>
  );
};
