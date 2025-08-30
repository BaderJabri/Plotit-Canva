import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { AppStateContext } from "../../../hooks/State";
import { Position, Size } from "../../../Engine/types";
import * as fabric from "fabric";
import { Slider, Text } from "@canva/app-ui-kit";

export const MenuSpacingControl = () => {
  const { dispatch, appState } = useContext(AppStateContext)!;

  const [spacingValue, setSpacingValue] = useState(1);
  const lastValueRef = useRef(spacingValue);

  const maxPossibleSpacing = useMemo(() => {
    const maxWidth = Math.max(
      ...appState.elements.map((element) => element.size.width)
    );
    const maxHeight = Math.max(
      ...appState.elements.map((element) => element.size.height)
    );
    const patternOffset = appState.patternOffset;
    const maxSpacing = Math.min(
      (patternOffset.x / maxWidth) * appState.spacing,
      (patternOffset.y / maxHeight) * appState.spacing
    );
    return maxSpacing;
  }, [appState.elements, appState.patternOffset, appState.spacing]);

  useEffect(() => {
    setSpacingValue(appState.spacing);
    lastValueRef.current = appState.spacing;
    slideStartValueRef.current = null;
  }, [appState.spacing]);

  const slideStartValueRef = useRef<number | null>(null);
  const objectListRef = useRef<fabric.Object[]>([]);
  const objectSizePositionScaleSnapshotsRef = useRef<
    {
      size: Size;
      position: Position;
      scaleX: number;
      scaleY: number;
    }[]
  >([]);

  const handleDown = () => {
    slideStartValueRef.current = spacingValue;
    const canvas = appState.elements[0]?.fabricObject?.canvas;
    objectListRef.current = canvas?.getObjects() || [];

    objectSizePositionScaleSnapshotsRef.current = objectListRef.current.map(
      (object) => {
        return {
          size: { width: object.width!, height: object.height! },
          position: { top: object.top!, left: object.left! },
          scaleX: object.scaleX,
          scaleY: object.scaleY,
        };
      }
    );

    objectListRef.current.forEach((object) => {
      const newTopLeft = object.getPointByOrigin("center", "center");
      object.set({
        left: newTopLeft.x,
        top: newTopLeft.y,
        originX: "center",
        originY: "center",
      });
    });
  };
  const handleUp = () => {
    if (slideStartValueRef.current === null) return;
    objectListRef.current.forEach((object) => {
      const newTopLeft = object.getPointByOrigin("left", "top");
      object.set({
        left: newTopLeft.x,
        top: newTopLeft.y,
      });

      object.setCoords();
    });
    dispatch({
      type: "CHANGE_SPACING",
      sizePosition: objectListRef.current
        .filter((object) => (object as any).isBleedingElement !== true)
        .map((object) => {
          return {
            size: {
              width: object.width! * object.scaleX!,
              height: object.height * object.scaleY!,
            },
            position: { top: object.top!, left: object.left! },
          };
        }),
      spacing: spacingValue,
    });
  };

  /*new function to handle spacing change*/
  const handleChange = (value: number) => {
    handleDown();
    let newValue = value;
    newValue = Math.min(maxPossibleSpacing, newValue);
    setSpacingValue(newValue);

    const newFactor = newValue / lastValueRef.current;

    lastValueRef.current = newValue;
    objectListRef.current.forEach((object) => {
      object.set({
        originX: "center",
        originY: "center",
        scaleX: object.scaleX * newFactor,
        scaleY: object.scaleY * newFactor,
      });
    });
    if (objectListRef.current.length > 0) {
      const canvas = objectListRef.current[0].canvas;
      canvas?.renderAll();
    }
    handleUp();
  };

  /*old function to handle spacing change*/
  // const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   let newValue = parseFloat(e.target.value);
  //   newValue = Math.min(maxPossibleSpacing, newValue);
  //   setSpacingValue(newValue);
  //
  //   const newFactor = newValue / lastValueRef.current;
  //
  //   lastValueRef.current = newValue;
  //   objectListRef.current.forEach((object) => {
  //     object.set({
  //       originX: "center",
  //       originY: "center",
  //       scaleX: object.scaleX * newFactor,
  //       scaleY: object.scaleY * newFactor,
  //     });
  //   });
  //   if (objectListRef.current.length > 0) {
  //     const canvas = objectListRef.current[0].canvas;
  //     canvas?.renderAll();
  //   }
  // };
  return (
    <div
      className="menu-section"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ marginTop: "1rem", width: "100%" }}>
        <Text size="medium" alignment="start" variant="bold">
          Spacing
        </Text>

        <Slider
          defaultValue={spacingValue}
          max={4}
          min={0.25}
          step={0.1}
          value={spacingValue}
          onChange={(value) => {
            handleChange(value);
          }}
          disabled={appState.elements.length === 0}
        />
      </div>

      {/*<label>Spacing</label>*/}
      {/*<input*/}
      {/*  type="range"*/}
      {/*  min=".25"*/}
      {/*  max={4}*/}
      {/*  // max={Math.min(maxPossibleSpacing, 4)}*/}
      {/*  step="0.01"*/}
      {/*  value={spacingValue}*/}
      {/*  onMouseDown={handleDown}*/}
      {/*  onMouseUp={handleUp}*/}
      {/*  // onChange={handleChange}*/}
      {/*  onTouchStart={handleDown}*/}
      {/*  onTouchEnd={handleUp}*/}
      {/*/>*/}
      {/*<div style={{ width: 50 }}>x{spacingValue.toFixed(2)}</div>*/}
    </div>
  );
};
