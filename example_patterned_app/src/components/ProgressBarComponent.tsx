import React from "react";

import { ImagesContext } from "../context/images.context";
import { ProgressBar } from "@canva/app-ui-kit";

export const ProgressBarComponent = () => {
  const {
    isGeneratingImages,
    progressBarValue,
    setProgressBarValue,
    setIsGeneratingImages,
  } = React.useContext(ImagesContext);

  React.useEffect(() => {
    if (isGeneratingImages) {
      // Start loading animation if isLoading is true
      const timer = setInterval(() => {
        setProgressBarValue((prevProgress) =>
          prevProgress >= 100 ? 100 : prevProgress + 1,
        );
      }, 500);

      return () => {
        clearInterval(timer);
      };
    }
  }, [isGeneratingImages]);

  return (
    <div>
      <ProgressBar
        onProgressAnimationEnd={(progress) => {
          if (progress === 100) {
            setIsGeneratingImages(false);
          }
        }}
        size="medium"
        tone="info"
        value={progressBarValue}
      />
    </div>
  );
};
