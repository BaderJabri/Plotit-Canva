import React, { useContext, useEffect, useMemo, useRef, useState } from "react";

import { UserContext } from "../../context/user.context";

import { Link, Slider, Text, Button, ColorSelector } from "@canva/app-ui-kit";
import { getTemporaryUrl } from "@canva/asset";
import { useSelection } from "utils/use_selection_hook";
import { getCurrentPageContext } from "@canva/design";
import { requestOpenExternalUrl } from "@canva/platform";

import "./editor.css";
import clsx from "clsx";
import customStyles from "styles/custom.css";

import { CoreCanvas } from "../CoreCanvas/CoreCanvas";
import { EditorCanvas } from "../EditorCanvas/EditorCanvas";
import { AppStateContext } from "../../hooks/CreateTabState";
import { resizeImage } from "../../libs/utils";
import { Size } from "../../types";
import { addImageToWhiteBoard } from "../../helpers";
import { FinalCanvas } from "../FinalCanvas/FinalCanvas";
import { createGuid } from "../../libs/utils";

import TransparentBackground from "../../public/images/transparent-background.jpg";

import FullDrop from "../../public/images/full-drop.png";
import HalfDrop from "../../public/images/half-drop.png";
import Brick from "../../public/images/brick.png";

import IconPlaceholder from "../../svg/IconPlaceholder";
import mixpanel from "../../libs/mixpanel";

export const Editor: React.FC = () => {
  const { user, canvaId } = React.useContext(UserContext);

  const context = useContext(AppStateContext)!;
  const {
    appState,
    addImage,
    setAppState,
    canRedo,
    canUndo,
    undo,
    redo,
    deleteElement,
  } = context;

  const [zoom, setZoom] = useState(0.5);
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewZoom, setPreviewZoom] = useState(1);

  const [previewResolution, setPreviewResolution] = useState<Size>({
    width: 300,
    height: 300,
  });

  const [canvasResolution, setCanvasResolution] = useState({
    width: 600,
    height: 800,
  });

  const resolutionFactor = 1.5;

  useEffect(() => {
    const getCanvasDimensions = async () => {
      const context = await getCurrentPageContext();

      setCanvasResolution({
        width: context.dimensions!.width * resolutionFactor || 2400,
        height: context.dimensions!.height * resolutionFactor || 2400,
      });
    };

    getCanvasDimensions();
  }, []);

  const [pan, setPan] = useState({
    x: 0,
    y: 0,
  });

  useEffect(() => {
    const keyboardListener = (evt: KeyboardEvent) => {
      evt.stopImmediatePropagation();
      if (evt.key === "z" && (evt.ctrlKey || evt.metaKey) && evt.shiftKey) {
        // handle redo action
        if (canRedo) redo();
        evt.preventDefault();
        evt.stopImmediatePropagation();
      } else if (evt.key === "z" && (evt.ctrlKey || evt.metaKey)) {
        // handle undo action
        if (canUndo) undo();
        evt.preventDefault();
        evt.stopImmediatePropagation();
      } else if (evt.key === "Delete") {
        const activeElementId = appState.elements[0]?.fabricObject?.canvas
          ?.getActiveObject()
          ?.get("elementId");
        if (activeElementId) {
          deleteElement(activeElementId);
          evt.preventDefault();
          evt.stopImmediatePropagation();
        }
      }
    };
    window.addEventListener("keydown", keyboardListener);
    return () => {
      window.removeEventListener("keydown", keyboardListener);
    };
  }, [canRedo, canUndo, undo, redo, appState, deleteElement]);

  /*TODO: CANVA USE SELECTION*/

  const [selectedImages, setSelectedImages] = useState<string[]>([]);

  const currentImageSelection = useSelection("image");

  const isImageElementSelected = currentImageSelection.count > 0;

  const [addImageToCanvas, setAddImageToCanvas] = useState(false);

  const repeatCanvasMemo = useMemo(() => {
    return (
      <EditorCanvas
        previewZoom={1}
        pan={pan}
        zoom={zoom}
        canvasId="repeat-canvas"
        canvasSize={previewResolution}
        parentZoom={previewZoom}
      />
    );
  }, [zoom, previewResolution, previewZoom, pan, appState]);

  const repeatCanvasDownload = useMemo(() => {
    return (
      <FinalCanvas
        previewZoom={1}
        pan={pan}
        zoom={zoom * resolutionFactor}
        canvasId="repeat-canvas-2"
        canvasSize={canvasResolution}
        parentZoom={previewZoom}
      />
    );
  }, [addImageToCanvas]);

  const addToCanvas = async () => {
    const element = document.getElementById(
      "repeat-canvas-2"
    ) as HTMLCanvasElement | null;
    if (!element) return;
    setAddImageToCanvas(true);

    const context = await getCurrentPageContext();

    const url = resizeImage(element, {
      width: context.dimensions!.width * resolutionFactor || 2400,
      height: context.dimensions!.height * resolutionFactor || 2400,
    });

    await addImageToWhiteBoard(url, zoom, "createTab");
    setAddImageToCanvas(false);

    mixpanel.track("Canva user add to canvas from create tab", {
      distinct_id: user?.uid && user?.uid,
      userId: user?.uid,
      canvaUserId: user?.canvaId || canvaId,
      imageUrl: url,
      canvasDimension: {
        width: context.dimensions!.width * resolutionFactor || 2400,
        height: context.dimensions!.height * resolutionFactor || 2400,
      },
    });
  };

  useEffect(() => {
    if (isImageElementSelected) {
      (async () => {
        const draft = await currentImageSelection.read();

        for (const content of draft.contents) {
          const { url } = await getTemporaryUrl({
            type: "IMAGE",
            ref: content.ref,
          });

          if (!addImageToCanvas) {
            setSelectedImages((prevState) => [...prevState, url]);

            const img = new Image();
            img.crossOrigin = "Anonymous";
            img.src = url;
            img.style.opacity = "0";

            img.onload = () => {
              const aspectRatio = img.width / img.height;
              img.width = 100;
              img.height = 100 / aspectRatio;
              document.body.appendChild(img);

              const newImageId = createGuid();

              appState.selectedElementId = newImageId;

              addImage(img, newImageId);
            };
          }
        }
      })();
    } else {
      // console.log("Element not selected");
    }
  }, [isImageElementSelected, currentImageSelection]);

  useEffect(() => {
    setAppState({ ...appState });
  }, [appState.elements]);

  /*Image Input style*/
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  // console.log("Elements", appState);

  const style = {
    background: isHovered
      ? "var(--ui-kit-color-secondary-hover)"
      : "var(--ui-kit-color-secondary)",
    padding: "1rem",
    transition: "background 0.3s ease",
    borderRadius: "4px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  };

  return (
    <div
      className="editor"
      style={{
        width: "100%",
        height: "100%",
        marginTop: "-1.5rem",
      }}
    >
      <div
        className="add-image-options menu-section"
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "0.5rem",
        }}
      >
        {/*UNDO & REDO BUTTONS*/}
        {appState.elements.length !== 0 && (
          <div
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
              marginRight: "0.2rem",
            }}
          >
            <div
              className={clsx(customStyles.createTabButtons)}
              onClick={() => {
                setAppState({
                  elements: [],
                  selectedElementId: null,
                  backgroundColor: "#ffffff",
                  patternOffset: {
                    x: 300,
                    y: 300,
                  },
                  placement: "full-drop",
                  debug: false,
                  maxLimitOfObjectSize: 1,
                });
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="25"
                viewBox="0 -960 960 960"
                width="25"
                fill="var(--ui-kit-color-secondary-fore)"
              >
                <path d="M440-122q-121-15-200.5-105.5T160-440q0-66 26-126.5T260-672l57 57q-38 34-57.5 79T240-440q0 88 56 155.5T440-202v80Zm80 0v-80q87-16 143.5-83T720-440q0-100-70-170t-170-70h-3l44 44-56 56-140-140 140-140 56 56-44 44h3q134 0 227 93t93 227q0 121-79.5 211.5T520-122Z" />
              </svg>
            </div>

            <div>
              <button
                onClick={undo}
                disabled={!canUndo}
                type="button"
                className={clsx(customStyles.createTabButtons)}
                style={{ marginRight: "1rem", marginLeft: "3rem" }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 -960 960 960"
                  height="25"
                  width="25"
                  fill="var(--ui-kit-color-secondary-fore)"
                >
                  <path d="M280-200v-80h284q63 0 109.5-40T720-420q0-60-46.5-100T564-560H312l104 104-56 56-200-200 200-200 56 56-104 104h252q97 0 166.5 63T800-420q0 94-69.5 157T564-200H280Z" />
                </svg>
                {/*<LuUndo2 size={20} />*/}
              </button>
              <button
                onClick={redo}
                disabled={!canRedo}
                type="button"
                className={clsx(customStyles.createTabButtons)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 -960 960 960"
                  height="25"
                  width="25"
                  fill="var(--ui-kit-color-secondary-fore)"
                >
                  <path d="M396-200q-97 0-166.5-63T160-420q0-94 69.5-157T396-640h252L544-744l56-56 200 200-200 200-56-56 104-104H396q-63 0-109.5 40T240-420q0 60 46.5 100T396-280h284v80H396Z" />
                </svg>
                {/*<LuRedo2 size={20} />*/}
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        id="core-canvas-container"
        style={{
          marginTop: "-0.5rem",
          // width: isMobile ? "100%" : "98%",
          height: appState.elements.length === 0 ? "230px" : "300px",
          // marginLeft: "0.5rem",
        }}
      >
        {appState.elements.length !== 0 ? (
          <CoreCanvas />
        ) : (
          <div className={clsx(customStyles.createTabEditorPreview)}>
            <IconPlaceholder />

            <Text
              variant="bold"
              size="medium"
              alignment="center"
              tone="secondary"
            >
              Select an element from your design or
            </Text>

            <div style={{ marginTop: "0.5rem", width: "88%" }}>
              <label
                htmlFor="file-upload"
                style={style}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                className={clsx(customStyles.uploadImageButton)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  strokeWidth={2}
                  style={{ marginRight: "0.3rem" }}
                >
                  <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
                  <g
                    id="SVGRepo_tracerCarrier"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  ></g>
                  <g id="SVGRepo_iconCarrier">
                    <path
                      d="M12 19V12M12 12L9.75 14.3333M12 12L14.25 14.3333M6.6 17.8333C4.61178 17.8333 3 16.1917 3 14.1667C3 12.498 4.09438 11.0897 5.59198 10.6457C5.65562 10.6268 5.7 10.5675 5.7 10.5C5.7 7.46243 8.11766 5 11.1 5C14.0823 5 16.5 7.46243 16.5 10.5C16.5 10.5582 16.5536 10.6014 16.6094 10.5887C16.8638 10.5306 17.1284 10.5 17.4 10.5C19.3882 10.5 21 12.1416 21 14.1667C21 16.1917 19.3882 17.8333 17.4 17.8333"
                      stroke="var(--ui-kit-color-typography-secondary)"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    ></path>
                  </g>
                </svg>

                <span className={clsx(customStyles.uploadImageText)}>
                  Upload an image
                </span>
              </label>
              <input
                ref={inputRef}
                id="file-upload"
                type="file"
                name="myImage"
                onChange={(event) => {
                  if (!event || !event.target || !event.target.files) return;
                  const src = URL.createObjectURL(event.target.files[0]);
                  const img = new Image();
                  img.src = src;
                  img.style.opacity = "0";
                  img.onload = () => {
                    const aspectRatio = img.width / img.height;
                    img.width = 100;
                    img.height = 100 / aspectRatio;
                    document.body.appendChild(img);

                    const newImageId = createGuid();

                    appState.selectedElementId = newImageId;

                    addImage(img, newImageId);
                    inputRef.current!.value = "";
                  };
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/*Stop 1*/}

      {/*Upload button below the editor*/}
      {appState.elements.length > 0 && (
        <div style={{ marginTop: "1.5rem", width: "100%" }}>
          <label
            htmlFor="file-upload"
            style={style}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className={clsx(customStyles.uploadImageButton)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              strokeWidth={2}
              style={{ marginRight: "0.3rem" }}
            >
              <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
              <g
                id="SVGRepo_tracerCarrier"
                stroke-linecap="round"
                stroke-linejoin="round"
              ></g>
              <g id="SVGRepo_iconCarrier">
                <path
                  d="M12 19V12M12 12L9.75 14.3333M12 12L14.25 14.3333M6.6 17.8333C4.61178 17.8333 3 16.1917 3 14.1667C3 12.498 4.09438 11.0897 5.59198 10.6457C5.65562 10.6268 5.7 10.5675 5.7 10.5C5.7 7.46243 8.11766 5 11.1 5C14.0823 5 16.5 7.46243 16.5 10.5C16.5 10.5582 16.5536 10.6014 16.6094 10.5887C16.8638 10.5306 17.1284 10.5 17.4 10.5C19.3882 10.5 21 12.1416 21 14.1667C21 16.1917 19.3882 17.8333 17.4 17.8333"
                  stroke="var(--ui-kit-color-secondary-fore)"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                ></path>
              </g>
            </svg>

            <span className={clsx(customStyles.uploadImageText)}>
              Upload an image
            </span>
          </label>
          <input
            ref={inputRef}
            id="file-upload"
            type="file"
            name="myImage"
            onChange={(event) => {
              if (!event || !event.target || !event.target.files) return;
              const src = URL.createObjectURL(event.target.files[0]);
              const img = new Image();
              img.src = src;
              img.style.opacity = "0";
              img.onload = () => {
                const aspectRatio = img.width / img.height;
                img.width = 100;
                img.height = 100 / aspectRatio;
                document.body.appendChild(img);

                const newImageId = createGuid();

                appState.selectedElementId = newImageId;

                addImage(img, newImageId);
                inputRef.current!.value = "";
              };
            }}
          />
        </div>
      )}

      {/* Stop 2 */}

      {/*Pattern & background*/}
      <div style={{ marginTop: "1.5rem" }}>
        {/*Pattern*/}
        <Text size="medium" alignment="start" variant="bold">
          Pattern
        </Text>

        <div
          style={{
            width: "100%",
            display: "flex",
            marginTop: "0.5rem",
            marginLeft: "0.235rem",
          }}
        >
          <div
            style={{
              marginRight: "1.5rem",
              borderRadius: "0.5rem",
              outline:
                appState.placement === "full-drop"
                  ? "3px solid var(--ui-kit-color-border-active)"
                  : "1px solid var(--ui-kit-color-border)",
              maxWidth: "60px",
              maxHeight: "60px",
              overflow: "hidden",
              cursor: "pointer",
            }}
            onClick={() => {
              setAppState({
                ...appState,
                placement: "full-drop",
              });
            }}
          >
            <img
              src={FullDrop}
              alt="full drop"
              width="60px"
              height="60px"
              style={{ objectFit: "cover" }}
            />
          </div>
          <div
            style={{
              marginRight: "1.5rem",
              borderRadius: "0.5rem",
              outline:
                appState.placement === "half-drop"
                  ? "3px solid var(--ui-kit-color-border-active)"
                  : "1px solid var(--ui-kit-color-border)",
              maxWidth: "60px",
              maxHeight: "60px",
              overflow: "hidden",
              cursor: "pointer",
            }}
            onClick={() => {
              setAppState({
                ...appState,
                placement: "half-drop",
              });
            }}
          >
            <img
              src={HalfDrop}
              alt="half drop"
              width="60px"
              height="60px"
              style={{ objectFit: "cover" }}
            />
          </div>
          <div
            style={{
              borderRadius: "0.5rem",
              outline:
                appState.placement === "brick"
                  ? "3px solid var(--ui-kit-color-border-active)"
                  : "1px solid var(--ui-kit-color-border)",
              maxWidth: "60px",
              maxHeight: "60px",
              overflow: "hidden",
              cursor: "pointer",
            }}
            onClick={() => {
              setAppState({
                ...appState,
                placement: "brick",
              });
            }}
          >
            <img
              src={Brick}
              alt="brick"
              width="60px"
              height="60px"
              style={{ objectFit: "cover" }}
            />
          </div>
        </div>
      </div>

      {/*Background*/}
      <div
        style={{
          marginTop: "1.5rem",
          position: "relative",
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text size="medium" alignment="start" variant="bold">
          Background color
        </Text>

        <div style={{ position: "relative" }}>
          <ColorSelector
            color={appState.backgroundColor}
            onChange={(color) => {
              setAppState({
                ...appState,
                backgroundColor: color,
              });
            }}
          />
        </div>
      </div>

      <div style={{ marginTop: "1.5rem" }}>
        <Text size="medium" alignment="start" variant="bold">
          Preview
        </Text>

        <div style={{ marginTop: "1rem" }}>
          {appState.elements.length > 0 ? (
            <div id="repeat-canvas-container">{repeatCanvasMemo}</div>
          ) : (
            <div
              style={{
                height: "300px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  backgroundImage: `url(${TransparentBackground})`,
                  objectFit: "cover",
                  objectPosition: "center",
                  backgroundRepeat: "repeat",
                  backgroundSize: "contain",
                  borderRadius: "0.5rem",
                }}
              ></div>
            </div>
          )}
        </div>
      </div>

      {/*Options*/}
      <div
        style={{
          marginTop: "1.5rem",
        }}
      >
        <div>
          <Text>Zoom</Text>
          <div style={{ marginTop: "-0.5rem" }}>
            <Slider
              defaultValue={zoom}
              max={1}
              min={0.1}
              step={0.1}
              value={zoom}
              onChange={(event) => {
                setZoom(event);
              }}
            />
          </div>
        </div>
        <div>
          <Text>Scroll horizontally</Text>
          <div style={{ marginTop: "-0.5rem" }}>
            <Slider
              defaultValue={pan.x}
              max={0.55}
              min={-0.45}
              step={0.01}
              value={pan.x}
              onChange={(event) => {
                setPan({
                  ...pan,
                  x: event,
                });
              }}
            />
          </div>
        </div>
        <div>
          <Text>Scroll vertically</Text>
          <div style={{ marginTop: "-0.5rem" }}>
            <Slider
              defaultValue={pan.y}
              max={0.55}
              min={-0.45}
              step={0.01}
              value={pan.y}
              onChange={(event) => {
                setPan({
                  ...pan,
                  y: event,
                });
              }}
            />
          </div>
        </div>
      </div>

      {/*--------------------------*/}
      <div id="menu1">
        <div style={{ display: "none" }}>{repeatCanvasDownload}</div>

        <div
          style={{ marginTop: "2rem" }}
          className={clsx(customStyles.addToDesignTextWrapper)}
        >
          <Button
            variant="primary"
            type="button"
            stretch
            onClick={addToCanvas}
            disabled={appState.elements.length === 0}
            loading={addImageToCanvas}
          >
            Add to design
          </Button>
        </div>

        <div>
          <p
            style={{
              textAlign: "center",
              display: "flex",
              justifyContent: "center",
              fontSize: "12px",
            }}
            className={clsx(customStyles.updatedWrapper)}
          >
            <span style={{ marginRight: "0.5rem" }}>
              Help us improve the app
            </span>
            <Text size="small" variant="bold">
              <Link
                href={`https://www.patterned.ai/canva-feedback?uemail=${user?.email}`}
                requestOpenExternalUrl={async () => {
                  await requestOpenExternalUrl({
                    url: `https://www.patterned.ai/canva-feedback?uemail=${user?.email}`,
                  });
                }}
              >
                share a feedback
              </Link>
            </Text>
          </p>
        </div>
      </div>
    </div>
  );
};

export function convertNumberToDecialPadded(number: number, padding: number) {
  const string = number.toString();
  let hasDecimal = string.includes(".");
  if (!hasDecimal) {
    return string + "." + "0".repeat(padding);
  }
  const decimalIndex = string.indexOf(".");
  const decimalLength = string.length - decimalIndex - 1;
  if (decimalLength < padding) {
    return string + "0".repeat(padding - decimalLength);
  }
}
