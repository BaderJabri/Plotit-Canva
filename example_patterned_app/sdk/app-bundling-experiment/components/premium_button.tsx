import * as React from "react";
import { Button } from "@canva/app-ui-kit";
import { PremiumFilledGoldIcon } from "./premium_filled_gold_icon";
import { PremiumFilledIcon } from "./premium_filled_icon";
import { ButtonProps } from "@canva/app-ui-kit/dist/esm/ui/apps/developing/ui_kit/components/button/button";

type PremiumButtonProps = ButtonProps & {
  experimentalPremiumAppUi?: boolean;
};

export const PremiumButton = ({
  experimentalPremiumAppUi,
  ...props
}: PremiumButtonProps) => {
  if (experimentalPremiumAppUi == null) {
    // User is part of control group
    return <Button {...props} />;
  }

  return (
    <Button
      {...props}
      icon={() =>
        experimentalPremiumAppUi ? (
          <PremiumFilledIcon />
        ) : (
          <PremiumFilledGoldIcon />
        )
      }
    />
  );
};
