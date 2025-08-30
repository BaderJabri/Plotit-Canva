/**
 * @alpha
 * Returns a JWT for authentication with your backend with premium access information. Use instead of
 * {@link https://www.canva.dev/docs/apps/api/user-auth-get-canva-user-token/}
 *
 * @returns The token
 *
 * @remarks
 * This token is mostly identical to {@link https://www.canva.dev/docs/apps/api/user-auth-get-canva-user-token/} except for an extra experimentalPremiumAccess claim.
 *
 * The experimentalPremiumAccess claim can be used to verify if a user has access to
 * premium features.
 *
 * experimentalPremiumAccess can be:
 * - (missing) - this user is in a control group/not enrolled in the experiment.
 * - true - allow access to a premium feature for this user
 * - false - deny access to a premium feature for this user
 */
export declare function getUserCapabilitiesToken(): Promise<UserCapabilitiesToken>;

/**
 * @alpha
 * Returns information about the user using the app.
 */
export declare function getUserInfo(): UserInfo | undefined;

/**
 * @alpha
 * Prompts a user to upgrade to have premium access.
 *
 * @remarks
 * Should be called when a user without premium access requests access to a premium feature.
 * If a user upgrades the app will reload. You should request a new user capabilities token.
 * If the user declines to upgrade, the promise will resolve. Continue to block
 * access to the feature.
 */
export declare function requestUpgrade(): Promise<void>;

/**
 * @alpha
 * UserCapabilitiesToken is the token that should be added to the headers on backend fetch requests.
 * It should be used instead of {@link https://www.canva.dev/docs/apps/api/user-auth-get-canva-user-token/}. It is identical to {@link https://www.canva.dev/docs/apps/api/user-auth-get-canva-user-token/} except for the extra experimentalPremiumAccess claim.
 *
 * The experimentalPremiumAccess claim can be used to verify if a user has access to
 * premium features.
 *
 * experimentalPremiumAccess can be:
 * - (missing) - this user is in a control group/not enrolled in the experiment.
 * - true - allow access to a premium feature for this user
 * - false - deny access to a premium feature for this user
 *
 * @remarks
 * This is an alias of the string type.
 */
export declare type UserCapabilitiesToken = string & {
  _userCapabilitiesToken: never;
};

/**
 * @alpha
 * Information about the user of the app
 */
export declare type UserInfo = {
  /**
   * For use in display only.
   * Not to be confused with {@link UserCapabilitiesToken} which is used for authorization.
   *
   * @remarks
   * experimentalPremiumAppUi can be:
   * - undefined - this user is in a control group/not enrolled in the experiment. Hide all premium app UI.
   * - true - the user is enrolled in the experiment and is a premium app user. Display premium app UI for a premium user.
   * - false - the user is enrolled in the experiment and is a free app user. Display premium app UI for a free user.
   */
  experimentalPremiumAppUi: boolean | undefined;
};
