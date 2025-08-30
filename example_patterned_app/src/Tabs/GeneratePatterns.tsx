/*React*/
import * as React from "react";

/*Canva*/
import { auth } from "@canva/user";
import { Link, Text } from "@canva/app-ui-kit";

/*Components*/
import {
  UserInfo,
  GeneratedImages,
  GeneratePatternInputs,
  ControlButtons,
  ProgressBarComponent,
} from "../components";

/*Helpers*/
import { generatePattern, login, startOver, logout } from "../helpers";

/*Libs*/
import mixpanel from "../libs/mixpanel";
import axios from "axios";

/*Styles*/
import canvaStyles from "styles/components.css";
import customStyles from "styles/custom.css";
import clsx from "clsx";

/*TS Types*/
import { APIState } from "../types";

/*Context*/
import { ImagesContext } from "../context/images.context";
import { UserContext } from "../context/user.context";
import { TabsContext } from "../context/tabs.context";

/*Icons*/
import { Feedback } from "../components/Feedback";
import { requestOpenExternalUrl } from "@canva/platform";
import { useContext, useEffect, useState } from "react";

/*
 * Styles
 * */
const NoneStyleImage = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M10.5 8.75a1.75 1.75 0 1 1-3.5 0 1.75 1.75 0 0 1 3.5 0Z"
      fill="currentColor"
    ></path>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M3 7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7Zm4-2.5h10A2.5 2.5 0 0 1 19.5 7v4.23l-.853-.854c-.485-.485-.892-.892-1.257-1.184-.384-.307-.79-.546-1.287-.616a2.625 2.625 0 0 0-.74 0c-.497.07-.903.309-1.287.616-.365.292-.772.7-1.257 1.184l-7.943 7.943A2.488 2.488 0 0 1 4.5 17V7A2.5 2.5 0 0 1 7 4.5Zm-.983 14.8c.302.128.634.2.983.2h10a2.5 2.5 0 0 0 2.5-2.5v-3.65l-1.884-1.884c-.522-.522-.871-.869-1.163-1.103-.281-.224-.439-.285-.562-.302a1.122 1.122 0 0 0-.317 0c-.122.017-.28.078-.561.302-.292.234-.64.581-1.163 1.103L6.017 19.3Z"
      fill="currentColor"
    ></path>
  </svg>
);

import { getUserCapabilitiesToken } from "@canva/app-bundling-experiment";

import { Styles } from "../constants";

export const GeneratePatterns = () => {
  // Tabs
  const { setActive } = useContext(TabsContext);

  // Authentication State
  const { user, setUser, canvaId } = React.useContext(UserContext);

  // App State
  const {
    images,
    setImages,
    setSelectedImage,
    setImageZoom,
    prompt,
    setPrompt,
    setIsGeneratingImages,
    numberOfImages,
    setNumberOfImages,
    errorMessage,
    setErrorMessage,
    isGeneratingImages,
    setProgressBarValue,
    setPromptErrorState,
    callId,
    setCallId,
    setStyleName,
    styleName,
  } = React.useContext(ImagesContext);

  const { setErrMsgHeader, setErrMsgBody, setShowError } =
    React.useContext(TabsContext);

  // GeneratePatterns pattern API request state
  const [requestState, setRequestState] = React.useState<APIState>("idle");

  /*Handle generating pattern*/
  const handleGeneratePattern = async () => {
    try {
      // check if there is no prompt.
      if (prompt.length === 0) {
        setPromptErrorState(true);
        return;
      }

      // check user credits
      let totalUserCredits: number = 0;

      if (user?.loginMethod === "canva") {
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

        const userData = await res.data;

        if (!userData.success) {
          // TODO: Break the function and show error alert
        }

        totalUserCredits = +userData.data.credits;
      }

      if (user?.loginMethod === "gmail") {
        const token = await auth.getCanvaUserToken();

        const response = await axios.post(
          `${BACKEND_HOST}/getUserData`,
          {
            uid: user?.uid,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (response && response.status !== 200) {
          // TODO: Break the function and show error alert
        }

        const data = await response.data;

        totalUserCredits = data.user.credit + data.user.subscriptionCredits;
      }

      if (numberOfImages > totalUserCredits) {
        setImages([]);
        setShowError(true);
        setErrMsgHeader(
          <span style={{ fontWeight: "bold" }}>
            You don't have enough credits.
          </span>
        );

        setErrMsgBody(
          <div style={{ marginLeft: "0.05rem" }}>
            <span>Visit</span>
            <span
              style={{
                marginLeft: "0.4rem",
              }}
              className={clsx(customStyles.alertLinkWrapper)}
            >
              <Link
                href={"https://www.patterned.ai/pricing"}
                requestOpenExternalUrl={async () => {
                  await requestOpenExternalUrl({
                    url: "https://www.patterned.ai/pricing",
                  });
                }}
                title="Patterned AI Pricing page"
                id="Pricing"
              >
                patterned.ai/pricing
              </Link>
            </span>
            <span style={{ marginLeft: "0.4rem" }}>
              to add credits. After payment, refresh the app to update your
              balance.
            </span>
          </div>
        );

        return;
      }

      setIsGeneratingImages(true);

      await generatePattern(
        images,
        setUser,
        setSelectedImage,
        setImages,
        setImageZoom,
        user!,
        numberOfImages,
        setRequestState,
        prompt,
        styleName,
        setPrompt,
        setIsGeneratingImages,
        setProgressBarValue,
        handleLogin,
        setErrMsgHeader,
        setErrMsgBody,
        setShowError,
        canvaId,
        setPromptErrorState,
        setCallId
      );
    } catch (error) {
      // console.log("Error generating image: ", error);
      // TODO: Show Error Message
    }
  };

  /*Start Over function*/
  const handleStartOver = () => {
    startOver(
      setImages,
      setPrompt,
      setNumberOfImages,
      setImageZoom,
      setSelectedImage,
      errorMessage,
      setErrorMessage,
      setStyleName,
      setCallId
    );

    const userId = user?.loginMethod === "gmail" ? user.uid : user?.canvaId;

    mixpanel.track("Canva user clicks on start over.", {
      distinct_id: userId,
      userId: userId,
      canvaUserId: user?.canvaId || canvaId,
    });
  };

  /*Login & Logout*/
  const handleLogin = async () => {
    await login(setUser, setErrMsgHeader, setErrMsgBody, setShowError);
  };

  const handleLogout = async () => {
    await logout(
      setUser,
      setImages,
      setPrompt,
      setNumberOfImages,
      setImageZoom,
      setSelectedImage,
      errorMessage,
      setErrorMessage,
      setStyleName,
      setCallId
    );

    const userId = user?.loginMethod === "gmail" ? user.uid : user?.canvaId;

    mixpanel.track("Canva user logout.", {
      distinct_id: userId,
      userId: userId,
      canvaUserId: user?.canvaId || canvaId,
    });
  };

  /*Handle displayed styles*/
  const [displayedStyles, setDisplayedStyles] = useState(Styles.slice(0, 5));

  useEffect(() => {
    // Update displayed styles if the selected style is from outside the first 5
    if (!displayedStyles.find((style) => style.styleName === styleName)) {
      const updatedStyles = [...Styles];
      const selectedStyleIndex = updatedStyles.findIndex(
        (style) => style.styleName === styleName
      );
      if (selectedStyleIndex !== -1) {
        const [selectedStyle] = updatedStyles.splice(selectedStyleIndex, 1);
        updatedStyles.unshift(selectedStyle);
        setDisplayedStyles(updatedStyles.slice(0, 5));
      }
    }
  }, [styleName]);

  const handleStyleClick = (style: any) => {
    if (displayedStyles[0].styleName !== style.styleName) {
      setStyleName(style.styleName);
      return;
    }
    setStyleName(style.styleName);
  };

  return (
    <div className={clsx(canvaStyles.scrollContainer)}>
      {/*TODO: REMOVE IT AFTER TEST THE SELECTION API*/}

      {/*TODO: TESTING SELECTION API ENDS HERE*/}
      {/*Error Message*/}
      {errorMessage?.length > 0 && (
        <div className={customStyles.center}>
          <p className={customStyles.error}>{errorMessage}</p>
        </div>
      )}

      {user && isGeneratingImages ? (
        <div className={customStyles.progressBarWrapper}>
          <p className={customStyles.progressBarWrapperText}>
            Your unique design is about to come alive! Please wait while we
            generate{" "}
            <span className={customStyles.progressBarWrapperTextPrompt}>
              &ldquo;{prompt.substring(0, 200) + "..."}&rdquo;
            </span>
          </p>
          <ProgressBarComponent />
        </div>
      ) : (
        <div>
          {/*Images*/}
          {images?.length > 0 && <GeneratedImages />}

          {/*Feedback form*/}
          {images?.length > 0 && (
            <Feedback
              userEmail={user?.loginMethod === "gmail" ? user?.email : ""}
              prompt={prompt}
              callId={callId}
            />
          )}

          {/*GeneratePatternInputs*/}
          <div
            style={{
              position: "relative",
              width: "100%",
            }}
          >
            <GeneratePatternInputs setNumberOfImages={setNumberOfImages} />

            {/*Styles*/}
            <div
              style={{
                marginTop: "1.5rem",
                position: "relative",
                width: "100%",
                display: "flex",
                flexDirection: "column",
                rowGap: "0.5rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "0.5rem",
                }}
              >
                <Text size="medium" alignment="start" variant="bold">
                  Styles
                </Text>
                <Text alignment="end" variant="bold" size="small">
                  <button
                    className={customStyles.seeAllBtn}
                    onClick={() => {
                      setActive("Styles");
                    }}
                  >
                    See all
                  </button>
                </Text>
              </div>

              <div
                className={clsx(customStyles.stylesWrapper)}
                style={{ paddingLeft: "0.3rem" }}
              >
                <div
                  style={{
                    height: "96px",
                    width: "96px",
                    borderRadius: "4px",
                    outline: !styleName
                      ? "2px solid var(--ui-kit-color-border-active)"
                      : "",
                  }}
                  className={clsx(customStyles.styleElement)}
                  onClick={() => {
                    // setSelectedStyle("None");
                    setStyleName(undefined);
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: "var(--ui-kit-color-surface)",
                      outline: !styleName ? "0px solid gray" : "1px solid gray",
                      overflow: "hidden",
                    }}
                    className={clsx(
                      customStyles.styleImage,
                      customStyles.imageContainer,
                      customStyles.noneImage
                    )}
                  >
                    <NoneStyleImage />
                  </div>
                  <Text alignment="center" variant="bold">
                    None
                  </Text>
                </div>

                {displayedStyles.map((style) => (
                  <div
                    key={style.styleName}
                    className={clsx(customStyles.styleElement)}
                    onClick={() => handleStyleClick(style)}
                  >
                    <img
                      src={style.styleImage}
                      alt={style.styleName}
                      style={{
                        height: "96px",
                        width: "96px",
                        outline:
                          styleName === style.styleName
                            ? "2px solid var(--ui-kit-color-border-active)"
                            : "",
                      }}
                      className={clsx(customStyles.styleImage)}
                    />

                    <Text alignment="center" variant="bold">
                      {style.styleName}
                    </Text>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/*Control buttons*/}
          <div className={customStyles.controlButtonsWrapper}>
            <ControlButtons
              requestState={requestState}
              generatePattern={handleGeneratePattern}
              startOver={handleStartOver}
              handleLogin={handleLogin}
            />
          </div>

          {user && (
            <div
              style={{
                marginTop: "8px",
                // width: "100%",
                // display: "flex",
                // marginInline: "auto",
                paddingLeft: "-16px!important",
              }}
            >
              <UserInfo user={user!} handleLogout={handleLogout} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
