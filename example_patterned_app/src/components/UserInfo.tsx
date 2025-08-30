import * as React from 'react';
import { Button, Link, Text } from '@canva/app-ui-kit';
import { requestOpenExternalUrl } from '@canva/platform';

/*Helpers*/
import customStyles from 'styles/custom.css';

/*Icons*/
import { CanvaUserType, GmailUserType } from '../types';
import clsx from 'clsx';
import { PremiumFilledGoldIcon } from '../../sdk/app-bundling-experiment/components';
import { requestUpgrade } from '@canva/app-bundling-experiment';
import { login } from '../helpers';
import { useContext, useEffect, useState } from 'react';
import { UserContext } from '../context/user.context';
import { TabsContext } from '../context/tabs.context';

interface UserInfoProps {
  user: CanvaUserType | GmailUserType;
  handleLogout: () => void;
}

export const UserInfo = ({ user: argUser, handleLogout }: UserInfoProps) => {
  const { setUser, user, userSignInWithGoogle, setUserSignInWithGoogle } =
    useContext(UserContext);
  const { setErrMsgHeader, setErrMsgBody, setShowError } =
    React.useContext(TabsContext);

  const handleLogin = async () => {
    setUserSignInWithGoogle(true);
    await login(setUser, setErrMsgHeader, setErrMsgBody, setShowError);
    setUserSignInWithGoogle(false);
  };

  const formatDate = (dateString: string): string => {
    // console.log({ dateString });
    const dateParts = dateString.split('/');
    const year = dateParts[0].slice(2);
    const month = dateParts[1];
    const day = dateParts[2];

    return `${day}/${month}/${year}`;
  };

  const reverseDate = (str: string): string => {
    return str.split('-').reverse().join('-');
  };

  const [formatExpirationDate, setFormatExpirationDate] = useState<
    string | null
  >(null);

  useEffect(() => {
    if (user) {
      const newDate = formatDate(user.creditExpirationDate);
      if (newDate.startsWith('undefined')) {
        let date = newDate.split('/')[2];

        setFormatExpirationDate(reverseDate(date));
        return;
      }
      setFormatExpirationDate(newDate);
    }
  }, [user]);

  if (userSignInWithGoogle) return;

  return (
    <div
      style={{
        // display: "flex",
        // flexDirection: "column",
        // justifyContent: "center",
        width: '100%',
        // textAlign: "center",
        // marginBottom: "-1rem",
        // background: "red",
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          // marginBottom: "-1rem",
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          {user && (!user?.premiumAccess || user?.loginMethod !== 'canva') && (
            <>
              {!user?.premiumAccess && user.loginMethod === 'canva' && (
                <div className={clsx(customStyles.svgPremiumIcon)}>
                  <PremiumFilledGoldIcon />
                </div>
              )}
              <h3
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  textAlign: 'center',
                  marginRight: '0.3rem',
                  marginLeft: '0.3rem',
                  marginBlock: 0,
                }}
              >
                You have{' '}
                {user?.loginMethod === 'gmail'
                  ? +user?.credit + +user?.subscriptionCredits
                  : // @ts-ignore
                    +user?.credits!}{' '}
                credits left.
              </h3>

              {!user?.premiumAccess && (
                <div
                  style={{ cursor: 'pointer' }}
                  className={clsx(customStyles.upgradeForMoreLink)}
                  onClick={async () => {
                    await requestUpgrade();
                  }}
                >
                  <Text size='small' variant='regular' tone='primary'>
                    Upgrade for more.
                  </Text>
                </div>
              )}
            </>
          )}
        </div>

        {/* {((user && user?.loginMethod === 'gmail') || !user?.premiumAccess) && (
          <div style={{ marginBottom: '0.125rem' }}>
            <Text size='xsmall' variant='regular' tone='primary'>
              Refresh at {formatExpirationDate}
            </Text>
          </div>
        )} */}
      </div>

      {user?.loginMethod === 'gmail' && (
        <p
          style={{
            textAlign: 'center',
            display: 'flex',
            justifyContent: 'center',
            marginTop: '1rem',
            marginBottom: '0rem',
            fontSize: '12px',
            lineHeight: '2.2rem',
          }}
          className={clsx(
            customStyles.updatedWrapper,
            customStyles.feedbackContentWrapper
          )}
        >
          <span style={{ marginRight: '0.4rem' }}>Need more credits?</span>
          <Text size='small' variant='bold' tone='primary'>
            <Link
              href={'https://www.patterned.ai/pricing'}
              requestOpenExternalUrl={async () => {
                await requestOpenExternalUrl({
                  url: 'https://www.patterned.ai/pricing',
                });
              }}
              title='Patterned AI Pricing page'
              id='Pricing'
            >
              Upgrade here
            </Link>
          </Text>
        </p>
      )}

      {user?.loginMethod === 'canva' && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <div style={{ marginRight: '0.25rem' }}>
            <Text size='small' alignment='center' variant='regular'>
              Alreay have PatternedAI account?
            </Text>
          </div>

          <div
            className={clsx(customStyles.upgradeForMoreLink)}
            style={{ cursor: 'pointer' }}
            onClick={handleLogin}
          >
            <Text size='small' variant='regular' tone='primary'>
              Connect.
            </Text>
          </div>
        </div>
      )}

      <p
        style={{
          textAlign: 'center',
          display: 'flex',
          justifyContent: 'center',
          marginTop: user?.loginMethod === 'gmail' ? '-0.6rem' : '-0.2rem',
          marginBottom: '0.8rem',
          fontSize: '12px',
        }}
        className={clsx(
          customStyles.updatedWrapper,
          customStyles.feedbackContentWrapper
        )}
      >
        <span style={{ marginRight: '0.5rem' }}>Help us improve.</span>
        <Text size='small' variant='bold'>
          <Link
            href={`https://www.patterned.ai/canva-feedback${
              user?.loginMethod === 'gmail' && '?uemail=${user?.email}'
            }`}
            requestOpenExternalUrl={async () => {
              await requestOpenExternalUrl({
                url: `https://www.patterned.ai/canva-feedback?uemail=${
                  user?.loginMethod === 'gmail' ? user?.email : ''
                }`,
              });
            }}
          >
            Share your feedback
          </Link>
        </Text>
      </p>

      {user?.loginMethod === 'gmail' && (
        <p
          style={{
            fontSize: '12px',
            textAlign: 'center',
            marginBlock: '0.4rem',
          }}
        >
          You are logged in as {user?.userName} ({user?.email})
        </p>
      )}

      {/*<div style={{ marginTop: "0.5rem" }}>*/}
      {/*  <span*/}
      {/*    style={{*/}
      {/*      fontSize: "13px",*/}
      {/*      textDecoration: "underline",*/}
      {/*      cursor: "pointer",*/}
      {/*    }}*/}
      {/*    onClick={handleLogout}*/}
      {/*  >*/}
      {/*    Logout*/}
      {/*  </span>*/}
      {/*</div>*/}
    </div>
  );
};
