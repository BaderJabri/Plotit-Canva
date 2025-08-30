import React, { useContext } from "react";
import { AppState, AppStateContext } from "../../hooks/CreateTabState";

type NumericKeysOfAppState = {
  [k in keyof AppState]: AppState[k] extends number ? k : never;
}[keyof AppState];

interface SliderFormProps {
  label: string;
  valueKey: NumericKeysOfAppState;
  maxValue: number;
  minValue: number;
  step: number;
}

export const SliderForm: React.FC<SliderFormProps> = (props) => {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error("SliderForm must be used within AppStateProvider");
  }
  const { appState, setAppState } = context;
  const value = appState[props.valueKey] || 0;

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value);
    setAppState({ ...appState, [props.valueKey]: newValue });
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
      }}
    >
      <div style={{ fontSize: 12 }}>{props.label}</div>
      <input
        type="range"
        min={props.minValue}
        max={props.maxValue}
        step={props.step}
        value={value}
        onChange={handleSliderChange}
      />
      <div style={{ width: 50 }}>{value}</div>
    </div>
  );
};
