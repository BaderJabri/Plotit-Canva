import { useContext, useEffect, useRef } from "react";
import * as fabric from "fabric";
import {
  generateFabricCanvasFromAppState,
  getObjectForElement,
  renderControlsOnHover,
  renderHeightAndWithRestriction,
  restrictMinimumScaling,
} from "../../libs/Generate";
import {
  BrickObjectPlacer,
  FullDropObjectPlacer,
  HalfDropObjectPlacer,
} from "../../libs/ObjectPlacer";
import {
  AppState,
  AppStateContext,
  EditorElement,
} from "../../hooks/CreateTabState";
import { ObjectPlacer } from "../../libs/ObjectPlacer";
import { SelectionManager } from "../../libs/core-canvas/SelectionManager";
import { ModifiedObject } from "../../libs/core-canvas/ModifiedObject";
import { MouseMovementManager } from "../../libs/core-canvas/MouseMovementManager";
import { CONFIG } from "../../data/constants";
import { CoreCanvasMenu } from "./CoreCanvasMenu";
import { BsThreeDots } from "react-icons/bs";
import { IoDuplicateOutline } from "react-icons/io5";

import "./core-canvas.css";
import { ActionMenu } from "./ActionMenu";
import React from "react";
// import { OpacitySlider } from "./OpacitySlider";
import { FiTrash2 } from "react-icons/fi";
import clsx from "clsx";
import customStyles from "styles/custom.css";
import { isMobile } from "react-device-detect";

export const CoreCanvas: React.FC = () => {
  const context = useContext(AppStateContext)!;
  const { appState, updateElementProperties, deleteElement } = context;
  const coreCanvasRef = useRef<HTMLCanvasElement>(null);
  const coreFabricRef = useRef<fabric.Canvas | null>(null);
  const [isActionMenuVisible, setIsActionMenuVisible] = React.useState(false);
  const [isOpacityMenuVisible, setIsOpacityMenuVisible] = React.useState(false);

  useEffect(() => {
    if (coreFabricRef.current) {
      return;
    }
    if (coreCanvasRef.current) {
      const canvas = new fabric.Canvas(coreCanvasRef.current, {
        width: document.documentElement.clientWidth - 2.5 * 15,
        height: appState.patternOffset.y,
      });
      canvas.selection = false;
      canvas.backgroundColor = "green";
      canvas.perPixelTargetFind = true;
      canvas.preserveObjectStacking = true;
      coreFabricRef.current = canvas;
      canvas.renderAll();
    }
  }, []);

  useEffect(() => {
    const canvas = coreFabricRef.current;
    if (!canvas) return;
    const bleedingElements: Record<string, fabric.Object[]> = {};
    generateFabricCanvasFromAppState(canvas, appState);
    appState.elements.forEach((element) => {
      if (!element.fabricObject) return;
      const bl = generateBleedingElements(
        appState,
        element,
        element.fabricObject
      );
      bl.forEach((element) => {
        canvas?.add(element);
      });
      bleedingElements[element.id] = bl;
    });

    canvas.forEachObject((object) => {
      renderControlsOnHover(object);
      restrictMinimumScaling(object, 0.01);
      renderHeightAndWithRestriction(
        object,
        appState.patternOffset.x * appState.maxLimitOfObjectSize,
        appState.patternOffset.y * appState.maxLimitOfObjectSize
      );
    });

    sortCanvasElementsWithAppStateElementId(appState, canvas);
    const originalElements = appState.elements.reduce((acc, element) => {
      if (!element.fabricObject) return acc;
      acc[element.id] = element.fabricObject;
      return acc;
    }, {} as Record<string, fabric.Object>);

    const mouseMovementManager = new MouseMovementManager(canvas);

    const selectionManager = new SelectionManager(
      {
        snapping: {
          enabled: CONFIG.SNAPPING_ENABLED,
          snappingDistance: CONFIG.SNAPPING_DISTANCE,
          guideLinesColor: CONFIG.SNAPPING_GUIDELINES_COLOR,
        },
      },
      appState.patternOffset,
      canvas,
      originalElements,
      bleedingElements,
      mouseMovementManager
    );
    const modifiedObject = new ModifiedObject(canvas, updateElementProperties);
    if (appState.selectedElementId) {
      selectionManager.selectElementId(appState.selectedElementId);
    }

    canvas.renderAll();
    mouseMovementManager.initEvents();
    selectionManager.initEvents();
    modifiedObject.initEvents();
    return () => {
      mouseMovementManager.disposeEvents();
      selectionManager.disposeEvents();
      modifiedObject.disposeEvents();
    };
  }, [appState, updateElementProperties]);

  return (
    <div
      tabIndex={0}
      style={{
        position: "relative",
        width: isMobile
          ? document.documentElement.clientWidth - 2.5 * 14
          : "100%",
        borderRadius: "0.5rem",
        // overflow: "hidden",
        height: "300px",
        marginTop: "2rem",
        boxSizing: "content-box",
        cursor: "pointer",
      }}
      onKeyDown={(event) => {
        if (event.key === "Delete" || event.key === "Backspace") {
          const canvas = coreFabricRef.current;
          if (!canvas) return;
          const selection = canvas.getActiveObject();
          if (!selection) return;
          const id = selection.get("elementId");
          deleteElement(id);
        }
      }}
    >
      <canvas
        id="core-canvas"
        ref={coreCanvasRef}
        style={{ borderRadius: "0.5rem" }}
      ></canvas>
      <CoreCanvasMenu
        actionMenu={
          <ActionMenu
            visible={isActionMenuVisible}
            object={coreFabricRef.current?.getActiveObject() ?? null}
            dismiss={() => setIsActionMenuVisible(false)}
          />
        }
        canvas={coreFabricRef.current}
        onChangeSelection={() => {
          setIsActionMenuVisible(false);
          // setIsOpacityMenuVisible(false);
        }}
        offsetX={0}
        offsetY={-64}
        positionX="center"
        positionY="top"
      >
        {(o) => {
          const id = o.get("elementId");
          if (!id) return null;
          return (
            <div
              style={{
                position: "relative",
              }}
            >
              <div
                style={{
                  pointerEvents: "auto",
                  position: "absolute",
                  cursor: "auto",
                }}
                className={clsx(
                  customStyles.coreCanvasMenuContainer,
                  customStyles.coreFloatingCard
                )}
              >
                <div
                  className={clsx(customStyles.coreCanvasMenuButton)}
                  onClick={(e) => {
                    context.duplicateElement(o.get("elementId"));
                    e.stopPropagation();
                  }}
                >
                  <IoDuplicateOutline
                    size={32}
                    style={{ padding: "12px" }}
                    stroke="black"
                    fill="black"
                  />
                </div>
                {/*<div*/}
                {/*  className={clsx(customStyles.coreCanvasMenuButton)}*/}
                {/*  onClick={(e) => {*/}
                {/*    setIsOpacityMenuVisible(!isOpacityMenuVisible);*/}
                {/*    if (isActionMenuVisible) {*/}
                {/*      setIsActionMenuVisible(false);*/}
                {/*    }*/}
                {/*    e.stopPropagation();*/}
                {/*  }}*/}
                {/*>*/}
                {/*  <svg*/}
                {/*    xmlns="http://www.w3.org/2000/svg"*/}
                {/*    width="32"*/}
                {/*    height="32"*/}
                {/*    viewBox="0 0 24 24"*/}
                {/*  >*/}
                {/*    <g fill="black" fill-rule="evenodd">*/}
                {/*      <path d="M3 2h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zm0 8h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1zm0 8h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1z"></path>*/}
                {/*      <path*/}
                {/*        d="M11 2h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zm0 8h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1zm0 8h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1z"*/}
                {/*        opacity=".45"*/}
                {/*      ></path>*/}
                {/*      <path*/}
                {/*        d="M19 2h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zm0 8h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1zm0 8h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1z"*/}
                {/*        opacity=".15"*/}
                {/*      ></path>*/}
                {/*      <path*/}
                {/*        d="M7 6h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zm0 8h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1z"*/}
                {/*        opacity=".7"*/}
                {/*      ></path>*/}
                {/*      <path*/}
                {/*        d="M15 6h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zm0 8h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1z"*/}
                {/*        opacity=".3"*/}
                {/*      ></path>*/}
                {/*    </g>*/}
                {/*  </svg>*/}
                {/*</div>*/}
                <div
                  className={clsx(customStyles.coreCanvasMenuButton)}
                  onClick={(e) => {
                    context.deleteElement(o.get("elementId"));
                    e.stopPropagation();
                  }}
                >
                  <FiTrash2
                    size={32}
                    style={{ padding: "12px" }}
                    stroke="black"
                  />
                </div>
                <div
                  className={clsx(customStyles.coreCanvasMenuButton)}
                  onClick={(e) => {
                    setIsActionMenuVisible(!isActionMenuVisible);
                    if (isOpacityMenuVisible) {
                      setIsOpacityMenuVisible(false);
                    }
                    e.stopPropagation();
                  }}
                  style={{}}
                >
                  <BsThreeDots
                    size={32}
                    style={{ padding: "12px" }}
                    stroke="black"
                    fill="black"
                  />
                </div>
                {/*TODO: UNCOMMENT WHEN THE OPACITY BUG FIXED*/}
                {/*{}isOpacityMenuVisible ? (
                  <div
                    style={{
                      position: "absolute",
                      background: "white",
                      transform: "translateY(40px)",
                    }}
                  >
                    <OpacitySlider
                      dismiss={() => {
                        setIsOpacityMenuVisible(false);
                      }}
                      opacity={o.opacity * 100}
                      onChange={(opacity) => {
                        updateElementProperties(id, { opacity: opacity / 100 });
                      }}
                    />
                  </div>
                ) : null}*/}
              </div>
            </div>
          );
        }}
      </CoreCanvasMenu>
    </div>
  );
};

function generateBleedingElements(
  appState: AppState,
  element: EditorElement,
  object: fabric.Object
) {
  const { left, top } = object;
  return getObjectPlacerWithAppState(appState)
    .getAllPositions({
      left: left + appState.patternOffset.x,
      top: top + appState.patternOffset.y,
    })
    .map((position) => {
      return {
        left: position.left - appState.patternOffset.x,
        top: position.top - appState.patternOffset.y,
      };
    })
    .filter((position) => {
      return !(
        Math.abs(position.left - left) < 5 && Math.abs(position.top - top) < 5
      );
    })
    .map((position) => {
      const o = getObjectForElement(element);
      o.set("elementId", element.id);
      o.set("isBleedingElement", true);
      o.set({
        left: position.left,
        top: position.top,
      });
      if (appState.debug) o.fill = "rgba(0,0,0,0.5)";
      return o;
    });
}

function sortCanvasElementsWithAppStateElementId(
  appState: AppState,
  canvas: fabric.Canvas
) {
  const elements = appState.elements;
  const idToOrder = elements.reduce((acc, element, index) => {
    acc[element.id] = index;
    return acc;
  }, {} as Record<string, number>);

  const fabricObjects = canvas.getObjects();
  canvas.remove(...fabricObjects);
  fabricObjects.sort((a, b) => {
    const aId = a.get("elementId");
    const bId = b.get("elementId");
    if (aId && bId) {
      return idToOrder[aId] - idToOrder[bId];
    }
    return 0;
  });
  canvas.add(...fabricObjects);
}

export function getObjectPlacerWithAppState(appState: AppState): ObjectPlacer {
  const offset = {
    x: appState.patternOffset.x,
    y: appState.patternOffset.y,
  };
  const canvasSize = { width: 300 * 3, height: 300 * 3 };
  switch (appState.placement) {
    case "full-drop":
      return new FullDropObjectPlacer(canvasSize, offset);
    case "half-drop":
      return new HalfDropObjectPlacer(canvasSize, offset);
    case "brick":
      return new BrickObjectPlacer(canvasSize, offset);
    default:
      return new FullDropObjectPlacer(canvasSize, offset);
  }
}
