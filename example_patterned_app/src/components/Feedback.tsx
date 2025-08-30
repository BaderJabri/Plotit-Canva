import React from "react";
import { Link, Text, OpenInNewIcon } from "@canva/app-ui-kit";
import clsx from "clsx";
import customStyles from "styles/custom.css";
import { BsFlag } from "react-icons/bs";
import { requestOpenExternalUrl } from "@canva/platform";

export const Feedback = ({ userEmail, prompt, callId }) => {
  return (
    <div
      className={clsx(customStyles.feedbackWrapper)}
      style={{ paddingBlock: "1rem" }}
    >
      <div className={clsx(customStyles.feedbackIconWrapper)}>
        <BsFlag className={clsx(customStyles.feedbackIcon)} />
      </div>
      <div className={clsx(customStyles.feedbackContentWrapper)}>
        <Text size="medium" variant="regular" tone="primary">
          As we continue to enhance this technology, your insights are
          invaluable. Please{" "}
          <Link
            href={`https://www.patterned.ai/canva-image-feedback?uemail=${userEmail}&gId=${callId}&p=${prompt}`}
            requestOpenExternalUrl={async () => {
              // Open the link in a new tab
              await requestOpenExternalUrl({
                url: `https://www.patterned.ai/canva-image-feedback?uemail=${userEmail}&gId=${callId}&p=${prompt}`,
              });
            }}
            title="Patterned AI Feedback"
            id="feedback"
          >
            share any feedback
          </Link>{" "}
          you have or report any issue.
        </Text>
      </div>
    </div>
  );
};
