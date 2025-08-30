import React, { useEffect } from "react";
import clsx from "clsx";
import customStyle from "styles/custom.css";

export type OpacitySliderProps = {
  opacity: number;
  onChange: (opacity: number) => void;
  dismiss: () => void;
};

export const OpacitySlider = (props: OpacitySliderProps) => {
  useEffect(() => {
    const dismiss = (e: MouseEvent) => {
      props.dismiss();
    };
    window.addEventListener("click", dismiss);
    return () => {
      window.removeEventListener("click", dismiss);
    };
  }, [props.dismiss]);

  return (
    <div
      className={clsx(customStyle.coreFloatingCard, customStyle.opacitySlider)}
    >
      <div className="top-row">
        <div className={clsx(customStyle.transparencyLabel)}>Transparency</div>
        {/*<div>*/}
        {/*  <div className="value">{props.opacity.toFixed(0)}%</div>*/}
        {/*</div>*/}
      </div>
      <div className="bottom-row">
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={props.opacity}
          onChange={(event) => {
            const opacity = parseFloat(event.target.value);
            props.onChange(opacity);
          }}
          className={clsx(customStyle.customOpacitySlider)}
        />
      </div>
    </div>
  );
};
