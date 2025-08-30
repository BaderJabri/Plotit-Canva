import React, { useContext, useEffect } from 'react';

/*Context*/
import { UserContext } from './context/user.context';
import { TabsContext } from './context/tabs.context';
import { ImagesContext } from './context/images.context';

/*Tabs*/
import { GeneratePatterns, Gallery, CreateTab, StylesTab } from './Tabs';

/*Styles*/
import clsx from 'clsx';
import canvaStyles from 'styles/components.css';
import customStyles from 'styles/custom.css';
import 'styles/custom.css';

/*Temp*/
import mixpanel from './libs/mixpanel';
import { Alert } from '@canva/app-ui-kit';

/*
 * Canva
 * */
import { getUserCapabilitiesToken } from '@canva/app-bundling-experiment';

/*
 * Libs
 * */
import axios from 'axios';

export const App = () => {
  // Authentication State
  const { setUser, user, canvaId } = React.useContext(UserContext);
  const { active, setActive, showError, errMsgHeader, errMsgBody } =
    useContext(TabsContext);
  const { isGeneratingImages } = React.useContext(ImagesContext);

  useEffect(() => {
    const decodeCapabilitiesToken = async () => {
      try {
        const userCapabilitiesToken = await getUserCapabilitiesToken();
        const res = await axios.post(
          `${BACKEND_HOST}/canvaLogin`,
          {},
          {
            headers: {
              Authorization: `Bearer ${userCapabilitiesToken}`,
              'Content-Type': 'application/json',
            },
          }
        );

        const data = await res.data;

        if (data.success) {
          const userData = { ...data.data, loginMethod: 'canva' };
          setUser(userData);
        }
      } catch (error) {
        // console.log("decode token", error);
      }
    };

    decodeCapabilitiesToken();
  }, []);

  // NOTE: this should happen when the user login with gmail.
  /*Check the user state if he logs in or not when he loads the app*/
  // useEffect(() => {
  //   /*Check auth state*/
  //   checkAuthenticationStatus()
  //     .then(async ({ status, user, canvaId }) => {
  //       // Check if user not logged in
  //       if (!user) {
  //         localStorage.removeItem("u-id");
  //         setCanvaId(canvaId);
  //         await mixpanel.track("Canva guest explores the app", {
  //           distinct_id: user?.uid && user?.uid,
  //           userId: user?.uid,
  //           canvaUserId: user?.canvaId || canvaId,
  //         });
  //         return;
  //       } else {
  //         await mixpanel.track("Canva user explores the app", {
  //           distinct_id: user?.uid && user?.uid,
  //           userId: user?.uid,
  //           canvaUserId: user?.canvaId || canvaId,
  //         });
  //
  //         setUser(user);
  //       }
  //     })
  //     .catch((error) => {
  //       // console.log({ error });
  //     });
  // }, []);

  if (active === 'Styles') {
    return <StylesTab />;
  }

  return (
    <main className={clsx(canvaStyles.scrollContainer, customStyles.main)}>
      {isGeneratingImages ? (
        <div></div>
      ) : (
        <div
          style={{
            background: 'var(--ui-kit-color-surface)',
            width: '100%',
            marginLeft: '-0.04rem',
            padding: 0,
            // paddingBottom: active === "generate" ? "1rem" : "",
          }}
        >
          <div className={clsx(customStyles.mainWrapper)}>
            <div
              className={clsx(customStyles.mainTabsWrapper)}
              style={{
                top:
                  showError && active === 'generate' && !isGeneratingImages
                    ? '1.8rem'
                    : '0rem',
                left: '1.67rem',
              }}
            >
              {showError && active === 'generate' && !isGeneratingImages && (
                <div className={clsx(customStyles.errorMessageWrapper)}>
                  <Alert tone='critical'>
                    <div>{errMsgHeader}</div>
                    <div>{errMsgBody}</div>
                  </Alert>
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  width: '100%',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <h2
                  style={{
                    width: '100%',
                    borderBottom:
                      active === 'generate'
                        ? '3px solid hsl(264.12, 100%, 61.96%)'
                        : 'transparent',
                    marginLeft: '-1px',
                    fontWeight: 600,
                    lineHeight: '22px',
                    fontSize: '1.4rem',
                    color:
                      active === 'generate'
                        ? 'var(--ui-kit-color-typography-primary)'
                        : 'var(--ui-kit-color-typography-tertiary)',
                  }}
                  className={clsx(
                    customStyles.mainTabsWrapperHeading,
                    active === 'generate'
                      ? customStyles.canvaSansMedium
                      : customStyles.canvaSansRegular
                  )}
                  onClick={async () => {
                    setActive('generate');

                    const userId =
                      user?.loginMethod === 'gmail' ? user.uid : user?.canvaId;

                    await mixpanel.track(
                      `Canva ${
                        userId ? 'user' : 'guest'
                      } clicks on generate tab`,
                      {
                        distinct_id: userId,
                        userId: userId,
                        canvaUserId: user?.canvaId || canvaId,
                      }
                    );
                  }}
                >
                  Generate
                </h2>
                <h2
                  style={{
                    width: '100%',
                    borderBottom:
                      active === 'create'
                        ? '3px solid hsl(264.12, 100%, 61.96%)'
                        : 'transparent',
                    marginRight: '-1px',
                    fontWeight: 600,
                    lineHeight: '22px',
                    fontSize: '1.4rem',
                    color:
                      active === 'create'
                        ? 'var(--ui-kit-color-typography-primary)'
                        : 'var(--ui-kit-color-typography-tertiary)',
                  }}
                  className={clsx(
                    customStyles.mainTabsWrapperHeading,
                    active === 'create'
                      ? customStyles.canvaSansMedium
                      : customStyles.canvaSansRegular
                  )}
                  onClick={async () => {
                    setActive('create');

                    const userId =
                      user?.loginMethod === 'gmail' ? user.uid : user?.canvaId;

                    await mixpanel.track(
                      `Canva ${userId ? 'user' : 'guest'} clicks on create tab`,
                      {
                        distinct_id: userId,
                        userId: userId,
                        canvaUserId: user?.canvaId || canvaId,
                      }
                    );
                  }}
                >
                  Create
                </h2>
                <h2
                  style={{
                    width: '100%',
                    borderBottom:
                      active === 'gallery'
                        ? '3px solid hsl(264.12, 100%, 61.96%)'
                        : 'transparent',
                    marginRight: '-1px',
                    fontWeight: 600,
                    lineHeight: '22px',
                    fontSize: '1.4rem',
                    color:
                      active === 'gallery'
                        ? 'var(--ui-kit-color-typography-primary)'
                        : 'var(--ui-kit-color-typography-tertiary)',
                  }}
                  className={clsx(
                    customStyles.mainTabsWrapperHeading,
                    active === 'gallery'
                      ? customStyles.canvaSansMedium
                      : customStyles.canvaSansRegular
                  )}
                  onClick={async () => {
                    setActive('gallery');

                    const userId =
                      user?.loginMethod === 'gmail' ? user.uid : user?.canvaId;

                    await mixpanel.track(
                      `Canva ${
                        userId ? 'user' : 'guest'
                      } clicks on gallery tab`,
                      {
                        distinct_id: userId && userId,
                        userId: userId,
                        canvaUserId: user?.canvaId || canvaId,
                      }
                    );
                  }}
                >
                  Gallery
                </h2>
              </div>
            </div>
          </div>
        </div>
      )}

      {/*<Rows spacing="2u">*/}
      <div
        style={{
          height: '89vh',
          overflowY: 'scroll',
          position: 'relative',
        }}
      >
        {active === 'generate' ? (
          <GeneratePatterns />
        ) : active === 'create' ? (
          <CreateTab />
        ) : (
          <Gallery />
        )}
      </div>
      {/*</Rows>*/}
    </main>
  );
};
