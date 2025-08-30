import * as React from "react";

/*Styles*/
import styles from "../../styles/components.css";
import clsx from "clsx";

interface NoneAuthUserProps {
  loginErrorMessage?: string;
  handleLogin: () => void;
}

export const NoneAuthUser = ({
  loginErrorMessage,
  handleLogin,
}: NoneAuthUserProps) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "80%",
      }}
    >
      <div>
        <h2 className={styles.center}>Welcome to PatternedAI App</h2>
        <p className={styles.center} style={{ marginTop: "0.5rem" }}>
          Please login to use the App
        </p>
      </div>
      {loginErrorMessage && loginErrorMessage?.length > 0 && (
        <div className={styles.center}>
          <p className={styles.error}>{loginErrorMessage}</p>
        </div>
      )}
      <button
        className={clsx(styles.button)}
        style={{ cursor: "pointer", marginTop: "2rem" }}
        onClick={handleLogin}
      >
        Login
      </button>
    </div>
  );
};
