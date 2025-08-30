import React from "react";
import styles from "styles/custom.css";
import clsx from "clsx";

export const Loading = () => {
  const length = 10;
  const myArray = Array.from({ length });

  return (
    <div className={clsx(styles.galleryImagesOuterWrapper)}>
      {myArray.map((_, index) => (
        <div key={index} className={styles.galleryImagesInnerWrapper}>
          <div
            style={{
              width: "100%",
              height: "250px",
              borderRadius: "4px",
              maxHeight: "150px",
              background: "#424344",
            }}
          ></div>
        </div>
      ))}
    </div>
  );
};
