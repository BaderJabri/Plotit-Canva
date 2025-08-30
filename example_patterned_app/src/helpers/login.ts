import { CanvaError } from "@canva/error";

import { auth } from "@canva/user";

import mixpanel from "../libs/mixpanel";
import { getUserCapabilitiesToken } from "@canva/app-bundling-experiment";
import axios from "axios";

export const login = async (
  setUser,
  setErrMsgHeader,
  setErrMsgBody,
  setShowError
) => {
  const token = await auth.getCanvaUserToken();
  await auth
    .requestAuthentication()
    .then((data) => {
      if (data.status === "COMPLETED") {
        // request to get user data from server
        fetch(`${BACKEND_HOST}/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
          .then((response) => response.json())
          .then(async (data) => {
            // get user capabilities token

            const userCapabilitiesToken = await getUserCapabilitiesToken();
            const res = await axios.post(
              `${BACKEND_HOST}/canvaLogin`,
              {},
              {
                headers: {
                  Authorization: `Bearer ${userCapabilitiesToken}`,
                  "Content-Type": "application/json",
                },
              }
            );

            const userCapabilitiesTokenData = await res.data;
            const { premiumAccess } = userCapabilitiesTokenData.data;

            const newUserData = {
              ...data.user,
              premiumAccess,
              loginMethod: "gmail",
            };

            // update user data
            localStorage.setItem("u-id", data.user.uid);
            setUser(newUserData);
            mixpanel.track("Canva user logged in.", {
              distinct_id: data?.user?.uid && data?.user?.uid,
              userId: data?.user?.uid && data?.user?.uid,
              canvaUserId: data?.user?.canvaId,
            });
          });
      } else if (data.status === "DENIED") {
        setShowError(true);
        setErrMsgHeader("Authentication error");
      }
    })
    .catch((error) => {
      if (error instanceof CanvaError) {
        switch (error.code) {
          case "PERMISSION_DENIED":
            setShowError(true);
            setErrMsgHeader("You don't have the required permissions.");
            break;
          case "USER_OFFLINE":
            setShowError(true);
            setErrMsgHeader("You're offline.");
            break;
          case "TIMEOUT":
            setShowError(true);
            setErrMsgHeader("The request timed out.");
            break;
        }
      }
    });
};
