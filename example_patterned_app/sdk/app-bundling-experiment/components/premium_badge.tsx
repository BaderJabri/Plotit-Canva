import * as React from "react";
import { Badge } from "@canva/app-ui-kit";
import { PremiumFilledIcon } from "./premium_filled_icon";
import { PremiumFilledGoldIcon } from "./premium_filled_gold_icon";
import styles from "../styles/components.css";

type PremiumBadgeProps = {
  experimentalPremiumAppUi?: boolean;
};

export const PremiumBadge = ({
  experimentalPremiumAppUi,
}: PremiumBadgeProps) => {
  if (experimentalPremiumAppUi == null) {
    // User is part of the control group
    return undefined;
  }

  return (
    <span className={styles.premiumBadge}>
      <Badge
        tone="contrast"
        // @ts-expect-error: The icon prop is not included in the public prop interface, so it will throw an error.
        icon={
          experimentalPremiumAppUi ? (
            <PremiumFilledIcon />
          ) : (
            <PremiumFilledGoldIcon />
          )
        }
        tooltipLabel={
          experimentalPremiumAppUi
            ? "Canva Pro subscribers get this element for free"
            : "Upgrade to Canva Pro to access this element"
        }
      />
    </span>
  );
};
