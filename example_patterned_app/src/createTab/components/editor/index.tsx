/*
 * React components
 * */
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';

/*
 * Canva components
 * */
import {
  Link,
  Slider,
  Text,
  Button,
  ColorSelector,
  Checkbox,
} from '@canva/app-ui-kit';
import { getTemporaryUrl } from '@canva/asset';
import { useSelection } from 'utils/use_selection_hook';
import { getCurrentPageContext } from '@canva/design';
import { requestOpenExternalUrl } from '@canva/platform';
import { upload } from '@canva/asset';
import { auth } from '@canva/user';
// import * as fabric from "fabric";

/*
 * Context
 * */
import { UserContext } from '../../../context/user.context';

/*
 * Hooks
 * */
import { AppStateContext } from '../../hooks';
import { useAppStateContext } from '../../hooks/AppContextProvider';

/*
 * Create tab components
 * */
import { CoreCanvas, RepeatCanvas } from '../../Engine/Components';
import { MenuSpacingControl } from '../Menu/submenu/MenuSpacingControl';

/*
 * Not used yet!
 * */
import {
  // MenuVariables,
  // MenuPreviewZoom,
  MenuElementProperty,
} from '../Menu/submenu';
// import { Menu } from "../Menu";

/*
 * Helpers
 * */
import { addImageToWhiteBoard } from '../../../helpers';
import { resizeImage } from '../../../libs/utils';
import { convertImageToBase64 } from '../../Engine/Logic/utils/imageToDataUrl';

/*
 * Data
 * */
import { CONFIG, TILABLE_CANVAS_CONSTANTS } from '../../data/constants';

/*
 * Icons
 * */
import FullDrop from '../../../public/images/full-drop.png';
import HalfDrop from '../../../public/images/half-drop.png';
import Brick from '../../../public/images/brick.png';
import TransparentBackground from '../../../public/images/transparent-background.jpg';

import IconPlaceholder from '../../../svg/IconPlaceholder';

/*
 * Style
 * */
import './editor.css';
import clsx from 'clsx';
import customStyles from 'styles/custom.css';

/*
 * Helpers
 * */
import { dataURLtoBlob } from '../helpers/dataUrlToBlob';
import { uploadToAws } from '../helpers/uploadToAws';
import { AppStateUtils } from '../../hooks/AppState';
import {
  // PremiumBadge,
  PremiumFilledGoldIcon,
  PremiumFilledIcon,
} from '../../../../sdk/app-bundling-experiment/components';
import { requestUpgrade } from '@canva/app-bundling-experiment';
// import { CanvaUserType, GmailUserType } from "../../../types";

export const Editor: React.FC = () => {
  // use context

  const { user } = React.useContext(UserContext);
  const { appState, canUndo, canRedo, dispatch } = useAppStateContext();
  const context = useContext(AppStateContext)!;

  // editor state
  const [zoom, setZoom] = useState(0.5);

  const [previewZoom, setPreviewZoom] = useState(1);

  const [finalResoluton, setFinalResoluton] = useState(
    CONFIG.STARTING_REPEAT_CANVAS_RESOLUTION
  );

  const [pan, setPan] = useState({
    x: 0,
    y: 0,
  });

  const [transparentBackground, setTransparentBackground] = useState(false);

  // used for the high resolution
  const [canvasWidthAndHeight, setCanvasWidthAndHeight] = useState<any>({
    dimensions: { width: 2048, height: 2048 },
  });

  // selection state
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const currentImageSelection = useSelection('image');
  const isImageElementSelected = currentImageSelection.count > 0;

  let resolutionFactor = 1.5;

  // Add image action state
  const [addImageToCanvas, setAddImageToCanvas] = useState(false);
  const [addToCanvasAndAssets, setAddToCanvasAndAssets] = useState(false);
  const [addToCanvasAndAssetsHigh, setAddToCanvasAndAssetsHigh] =
    useState(false);

  /*Preview Canvas*/
  const repeatCanvasPreviewWindow = useMemo(() => {
    return (
      <RepeatCanvas
        previewZoom={1}
        pan={pan}
        zoom={zoom}
        canvasId='repeat-canvas'
        canvasSize={finalResoluton}
        parentZoom={previewZoom}
      />
    );
  }, [zoom, finalResoluton, previewZoom, pan]);

  // get current canva page context.
  useEffect(() => {
    const getPageContext = async () => {
      const context = await getCurrentPageContext();
      setCanvasWidthAndHeight(context);
    };

    getPageContext();
  }, []);

  /* Tilable Canvas */
  // add tilable image to canvas
  const addToCanvas = async () => {
    try {
      setAddImageToCanvas(true);

      const element = document.getElementById(
        'tilable-canvas'
      ) as HTMLCanvasElement | null;
      if (!element) return;

      const url = resizeImage(element, {
        width: 2048,
        height: 2048,
      });

      // @ts-ignore
      upload({
        type: 'IMAGE',
        mimeType: 'image/png',
        url: url,
        thumbnailUrl: url,
      }).then(async ({ ref, whenUploaded }) => {
        setAddAwsImageToCanvas(true);
        await addImageToWhiteBoard(ref, zoom, 'createTab', 'center');
        whenUploaded().then(() => {
          setAddAwsImageToCanvas(false);
        });
      });
    } catch (error) {
      // console.log("Error add image.", error);
    } finally {
      setAddImageToCanvas(false);
    }
  };

  const tilableCanvas = useMemo(() => {
    return (
      <AppStateContext.Provider
        value={{
          ...context,
          appState: {
            ...appState,
            backgroundColor: transparentBackground
              ? 'transparent'
              : appState.backgroundColor,
          },
        }}
      >
        <RepeatCanvas
          zoom={TILABLE_CANVAS_CONSTANTS.zoom}
          pan={TILABLE_CANVAS_CONSTANTS.pan}
          canvasSize={{
            width: appState.patternOffset.x * 2,
            height: appState.patternOffset.y * 2,
          }}
          canvasId='tilable-canvas'
          previewZoom={TILABLE_CANVAS_CONSTANTS.previewZoom}
          parentZoom={TILABLE_CANVAS_CONSTANTS.parentZoom}
        />
      </AppStateContext.Provider>
    );
  }, [zoom, addImageToCanvas, appState, transparentBackground]);

  // repeated canvas
  const repeatedCanvas = useMemo(() => {
    return (
      <AppStateContext.Provider
        value={{
          ...context,
          appState: {
            ...appState,
            backgroundColor: transparentBackground
              ? 'transparent'
              : appState.backgroundColor,
          },
        }}
      >
        <RepeatCanvas
          zoom={zoom * resolutionFactor}
          pan={TILABLE_CANVAS_CONSTANTS.pan}
          canvasSize={{
            width:
              canvasWidthAndHeight.dimensions.width * resolutionFactor || 2400,
            height:
              canvasWidthAndHeight.dimensions.height * resolutionFactor || 2400,
          }}
          canvasId='tilable-canvas-high'
          previewZoom={TILABLE_CANVAS_CONSTANTS.previewZoom}
          parentZoom={TILABLE_CANVAS_CONSTANTS.parentZoom}
        />
      </AppStateContext.Provider>
    );
  }, [
    appState.patternOffset,
    zoom,
    addToCanvasAndAssetsHigh,
    setCanvasWidthAndHeight,
    canvasWidthAndHeight,
    transparentBackground,
  ]);

  function getDataUrlSizeInMB(dataUrl: string): number {
    if (!dataUrl.includes(',')) {
      throw new Error('Invalid Data URL');
    }

    const base64String = dataUrl.split(',')[1];

    // Remove any padding characters
    const paddingLength = (base64String.match(/=+$/) || [''])[0].length;
    const base64Length = base64String.length - paddingLength;

    const sizeInBytes = (base64Length * 3) / 4;
    const sizeInMB = sizeInBytes / (1024 * 1024);
    return sizeInMB;
  }

  const uploadToCanvaAssetAndAddToCanvas = async (url: string) => {
    try {
      // @ts-ignore
      await upload({
        type: 'IMAGE',
        mimeType: 'image/png',
        url: url,
        thumbnailUrl: url,
      })
        .then(async ({ ref, whenUploaded }) => {
          setAddAwsImageToCanvas(true);
          await addImageToWhiteBoard(ref, zoom, 'createTab', 'fill');

          whenUploaded().then(() => {
            setAddToCanvasAndAssetsHigh(false);
          });
        })
        .finally(() => {
          setAddAwsImageToCanvas(false);
        });
    } catch (error) {
    } finally {
      setAddToCanvasAndAssetsHigh(false);
      setAddAwsImageToCanvas(false);
    }
  };

  const handleUploadToAwsAndAddToCanvas = async ({
    useUploadToAwsFn,
  }: {
    useUploadToAwsFn: boolean;
  }) => {
    try {
      let element = document.getElementById(
        'tilable-canvas-high'
      ) as HTMLCanvasElement | null;

      if (!element) {
        return;
      }

      setAddToCanvasAndAssetsHigh(true);

      const context = await getCurrentPageContext();

      let url: string;

      url = resizeImage(element, {
        width: context.dimensions!.width * resolutionFactor || 2400,
        height: context.dimensions!.height * resolutionFactor || 2400,
      });

      let imageSizeInMB = getDataUrlSizeInMB(url);

      if (imageSizeInMB === 0) {
        setCanvasWidthAndHeight({ dimensions: { width: 5000, height: 5000 } });

        let element = document.getElementById(
          'tilable-canvas-high'
        ) as HTMLCanvasElement | null;

        if (!element) {
          return;
        }

        url = resizeImage(element, {
          width: 5000,
          height: 5000,
        });

        imageSizeInMB = getDataUrlSizeInMB(url);
      }

      if (imageSizeInMB >= 8) {
        if (useUploadToAwsFn) {
          const blob = dataURLtoBlob(url);

          const file = new File([blob], 'canvas-image.png', {
            type: blob.type,
          });

          let count = 0;
          const intervalId = setInterval(() => {
            // console.log(`Elapsed time: ${count} seconds`);
            count += 1;
          }, 1000); // Log every second

          let awsImageUrl: string | null = null;

          try {
            const token = await auth.getCanvaUserToken();
            awsImageUrl = await uploadToAws({
              file,
              userId: user?.loginMethod === 'gmail' ? user.uid : user?.canvaId!,
              token,
            });
          } catch (error) {
            console.error('Upload failed:', error);
            // TODO: SHOW ERROR ALERT
            return;
          } finally {
            clearInterval(intervalId);
            // console.log(`Total upload time: ${count} seconds`);
          }

          if (awsImageUrl) {
            try {
              await uploadToCanvaAssetAndAddToCanvas(awsImageUrl);
            } catch (error) {
              // console.log("Error upload to canva assets and add to canvas");
              return;
            }
          } else {
            console.error('AWS image URL is not available.');
            setAddAwsImageToCanvas(false);
            return;
          }
        } else {
          url = resizeImage(element, {
            width: 5000,
            height: 5000,
          });

          const imageSizeInMB = getDataUrlSizeInMB(url);

          try {
            await uploadToCanvaAssetAndAddToCanvas(url);
          } catch (error) {
            // console.log("Error upload to canva assets and add to canvas");
            return;
          }
        }
      } else {
        try {
          await uploadToCanvaAssetAndAddToCanvas(url);
        } catch (error) {
          // console.log("Error upload to canva assets and add to canvas");
          return;
        }
      }
    } catch (error) {
      // console.log("Error add image.", error);
    } finally {
      setAddToCanvasAndAssetsHigh(false);
      setAddAwsImageToCanvas(false);
    }
  };

  /*Image Input style*/
  const [isHovered, setIsHovered] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const style = {
    background: isHovered
      ? 'var(--ui-kit-color-secondary-hover)'
      : 'var(--ui-kit-color-secondary)',
    padding: '1rem',
    transition: 'background 0.3s ease',
    borderRadius: '4px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  };

  useEffect(() => {
    const keyboardListener = (evt: KeyboardEvent) => {
      evt.stopImmediatePropagation();
      if (evt.key === 'z' && (evt.ctrlKey || evt.metaKey) && evt.shiftKey) {
        // handle redo action
        if (canRedo) {
          dispatch({ type: 'REDO' });
        }
        evt.preventDefault();
        evt.stopImmediatePropagation();
      } else if (evt.key === 'z' && (evt.ctrlKey || evt.metaKey)) {
        // handle undo action
        if (canUndo) {
          dispatch({ type: 'UNDO' });
        }
        evt.preventDefault();
        evt.stopImmediatePropagation();
      } else if (evt.key === 'Delete') {
        const activeElementId = appState.elements[0]?.fabricObject?.canvas
          ?.getActiveObject()
          ?.get('elementId');
        if (activeElementId) {
          dispatch({ type: 'DELETE_ELEMENT', id: activeElementId });
          evt.preventDefault();
          evt.stopImmediatePropagation();
        }
      }
    };
    window.addEventListener('keydown', keyboardListener);
    return () => {
      window.removeEventListener('keydown', keyboardListener);
    };
  }, [canRedo, canUndo, dispatch, appState]);

  const [addAwsImageToCanvas, setAddAwsImageToCanvas] = useState(false);

  // const currentTextSelection = useSelection("plaintext");
  // const isTextElementSelected = currentTextSelection.count > 0;

  // watch text selection
  // useEffect(() => {
  //   if (!addAwsImageToCanvas) {
  //     if (isTextElementSelected) {
  //       (async () => {
  //         const draft = await currentTextSelection.read();
  //         for (const content of draft.contents) {
  //           if (!addImageToCanvas) {
  //             dispatch({ type: "ADD_TEXT_ELEMENT", text: content.text });
  //             setAutoEditText(autoEditText + 1);
  //           }
  //         }
  //       })();
  //     }
  //   }
  // }, [isTextElementSelected, currentTextSelection]);

  // watch image selection
  useEffect(() => {
    if (!addAwsImageToCanvas) {
      if (isImageElementSelected) {
        (async () => {
          const draft = await currentImageSelection.read();

          for (const content of draft.contents) {
            const { url } = await getTemporaryUrl({
              type: 'IMAGE',
              ref: content.ref,
            });

            if (!addImageToCanvas) {
              setSelectedImages((prevState) => [...prevState, url]);

              const img = new window.Image();
              img.crossOrigin = 'Anonymous';
              img.src = url;
              img.style.opacity = '0';

              img.onload = () => {
                const aspectRatio = img.width / img.height;
                img.width = 100;
                img.height = 100 / aspectRatio;
                document.body.appendChild(img);

                const base64 = convertImageToBase64(img);
                dispatch({
                  type: 'ADD_IMAGE_ELEMENT',
                  imgElement: img,
                  src: base64,
                });
              };
            }
          }
        })();
      } else {
        // console.log("Element not selected");
      }
    }
  }, [isImageElementSelected, currentImageSelection]);

  // When Text is added, automatically enter edit mode
  // const [autoEditText, setAutoEditText] = useState<number>(0);
  // const lastAutoEditTextRun = useRef<number>(0);

  // useEffect(() => {
  //   const handleAutoEditText = () => {
  //     if (autoEditText === 0 || autoEditText === lastAutoEditTextRun.current) {
  //       return;
  //     }
  //
  //     if (autoEditText > lastAutoEditTextRun.current) {
  //       lastAutoEditTextRun.current = autoEditText;
  //
  //       const lastElement =
  //         context.appState.elements[context.appState.elements.length - 1];
  //       const object = lastElement?.fabricObject;
  //       const selectedElementId = context.appState.selectedElementId;
  //
  //       if (
  //         lastElement &&
  //         selectedElementId &&
  //         selectedElementId === lastElement.id &&
  //         lastElement?.type === "text" &&
  //         object &&
  //         object instanceof fabric.Textbox
  //       ) {
  //         object.enterEditing();
  //         object.selectAll();
  //       }
  //     }
  //   };
  //
  //   const timer = setTimeout(handleAutoEditText, 100);
  //
  //   return () => clearTimeout(timer);
  // }, [
  //   context.appState.elements,
  //   context.appState.selectedElementId,
  //   autoEditText,
  // ]);

  useEffect(() => {
    context.dispatch({
      type: 'REORDER_ELEMENTS',
      elements: appState.elements,
      selectedElement: appState.selectedElementId!,
    });
  }, [appState.elements]);

  useEffect(() => {
    const loadAppState = async () => {
      if (typeof window !== 'undefined') {
        if (localStorage.getItem('canva-patternedai') !== null) {
          const appState = localStorage.getItem('canva-patternedai') as any;

          if (!appState) return;

          const state = await AppStateUtils.ConvertJsonStringToState(appState);

          dispatch({ type: 'RESET_TO', state });
        }
      }
    };

    loadAppState();
  }, []);

  return (
    <div
      className='editor'
      style={{
        width: '100%',
        height: '100%',
        marginTop: '-1.5rem',
      }}
    >
      <div
        className='add-image-options menu-section'
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '0.5rem',
          marginBottom: '1rem',
        }}
      >
        {/*UNDO & REDO BUTTONS*/}
        {appState.elements.length > 0 && (
          <div
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              marginRight: '0.2rem',
            }}
          >
            <div
              className={clsx(customStyles.createTabButtons)}
              onClick={() => {
                dispatch({
                  type: 'SET',
                  newState: {
                    patternOffset: {
                      x: 300,
                      y: 300,
                    },
                    spacing: 1,
                    elements: [],
                    debug: false,
                    backgroundColor: '#fff',
                    maxLimitOfObjectSize: 1,
                    placement: 'full-drop',
                    selectedElementId: null,
                  },
                });

                localStorage.removeItem('canva-patternedai');
              }}
            >
              <svg
                xmlns='http://www.w3.org/2000/svg'
                height='25'
                viewBox='0 -960 960 960'
                width='25'
                fill='var(--ui-kit-color-secondary-fore)'
              >
                <path d='M440-122q-121-15-200.5-105.5T160-440q0-66 26-126.5T260-672l57 57q-38 34-57.5 79T240-440q0 88 56 155.5T440-202v80Zm80 0v-80q87-16 143.5-83T720-440q0-100-70-170t-170-70h-3l44 44-56 56-140-140 140-140 56 56-44 44h3q134 0 227 93t93 227q0 121-79.5 211.5T520-122Z' />
              </svg>
            </div>

            <div>
              <button
                // onClick={undo}
                onClick={() => {
                  dispatch({ type: 'UNDO' });
                }}
                disabled={!canUndo}
                type='button'
                className={clsx(customStyles.createTabButtons)}
                style={{ marginRight: '1rem', marginLeft: '3rem' }}
              >
                <svg
                  xmlns='http://www.w3.org/2000/svg'
                  viewBox='0 -960 960 960'
                  height='25'
                  width='25'
                  fill='var(--ui-kit-color-secondary-fore)'
                >
                  <path d='M280-200v-80h284q63 0 109.5-40T720-420q0-60-46.5-100T564-560H312l104 104-56 56-200-200 200-200 56 56-104 104h252q97 0 166.5 63T800-420q0 94-69.5 157T564-200H280Z' />
                </svg>
                {/*<LuUndo2 size={20} />*/}
              </button>
              <button
                // onClick={redo}
                onClick={() => {
                  dispatch({ type: 'REDO' });
                }}
                disabled={!canRedo}
                type='button'
                className={clsx(customStyles.createTabButtons)}
              >
                <svg
                  xmlns='http://www.w3.org/2000/svg'
                  viewBox='0 -960 960 960'
                  height='25'
                  width='25'
                  fill='var(--ui-kit-color-secondary-fore)'
                >
                  <path d='M396-200q-97 0-166.5-63T160-420q0-94 69.5-157T396-640h252L544-744l56-56 200 200-200 200-56-56 104-104H396q-63 0-109.5 40T240-420q0 60 46.5 100T396-280h284v80H396Z' />
                </svg>
                {/*<LuRedo2 size={20} />*/}
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        id='core-canvas-container'
        style={{
          marginTop: '-0.5rem',
          // width: isMobile ? "100%" : "98%",
          height: appState.elements.length === 0 ? '230px' : '300px',
          // marginLeft: "0.5rem",
        }}
      >
        {appState.elements.length > 0 ? (
          <CoreCanvas />
        ) : (
          <div className={clsx(customStyles.createTabEditorPreview)}>
            <IconPlaceholder />

            <Text
              variant='bold'
              size='medium'
              alignment='center'
              tone='secondary'
            >
              Select an element from your design or
            </Text>

            <div style={{ marginTop: '0.5rem', width: '88%' }}>
              <label
                htmlFor='file-upload'
                style={style}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                className={clsx(customStyles.uploadImageButton)}
              >
                <svg
                  viewBox='0 0 24 24'
                  fill='none'
                  xmlns='http://www.w3.org/2000/svg'
                  width='24'
                  height='24'
                  strokeWidth={2}
                  style={{ marginRight: '0.3rem' }}
                >
                  <g id='SVGRepo_bgCarrier' strokeWidth='0'></g>
                  <g
                    id='SVGRepo_tracerCarrier'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  ></g>
                  <g id='SVGRepo_iconCarrier'>
                    <path
                      d='M12 19V12M12 12L9.75 14.3333M12 12L14.25 14.3333M6.6 17.8333C4.61178 17.8333 3 16.1917 3 14.1667C3 12.498 4.09438 11.0897 5.59198 10.6457C5.65562 10.6268 5.7 10.5675 5.7 10.5C5.7 7.46243 8.11766 5 11.1 5C14.0823 5 16.5 7.46243 16.5 10.5C16.5 10.5582 16.5536 10.6014 16.6094 10.5887C16.8638 10.5306 17.1284 10.5 17.4 10.5C19.3882 10.5 21 12.1416 21 14.1667C21 16.1917 19.3882 17.8333 17.4 17.8333'
                      stroke='var(--ui-kit-color-typography-secondary)'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    ></path>
                  </g>
                </svg>

                <span className={clsx(customStyles.uploadImageText)}>
                  Upload an image
                </span>
              </label>
              <input
                ref={inputRef}
                id='file-upload'
                type='file'
                name='myImage'
                onChange={(event) => {
                  if (!event || !event.target || !event.target.files) return;
                  const src = URL.createObjectURL(event.target.files[0]);
                  const img = new window.Image();
                  img.src = src;
                  img.style.opacity = '0';
                  img.onload = () => {
                    const aspectRatio = img.width / img.height;
                    img.width = 100;
                    img.height = 100 / aspectRatio;
                    document.body.appendChild(img);

                    const base64 = convertImageToBase64(img);
                    dispatch({
                      type: 'ADD_IMAGE_ELEMENT',
                      imgElement: img,
                      src: base64,
                    });

                    inputRef.current!.value = '';
                  };
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/*Text props*/}
      <div style={{ marginTop: '1rem', width: '100%' }}>
        <MenuElementProperty />
      </div>

      {/*Upload button below the editor*/}
      {appState.elements.length > 0 && (
        <div style={{ marginTop: '1.5rem', width: '100%' }}>
          <label
            htmlFor='file-upload'
            style={style}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className={clsx(customStyles.uploadImageButton)}
          >
            <svg
              viewBox='0 0 24 24'
              fill='none'
              xmlns='http://www.w3.org/2000/svg'
              width='24'
              height='24'
              strokeWidth={2}
              style={{ marginRight: '0.3rem' }}
            >
              <g id='SVGRepo_bgCarrier' strokeWidth='0'></g>
              <g
                id='SVGRepo_tracerCarrier'
                strokeLinecap='round'
                strokeLinejoin='round'
              ></g>
              <g id='SVGRepo_iconCarrier'>
                <path
                  d='M12 19V12M12 12L9.75 14.3333M12 12L14.25 14.3333M6.6 17.8333C4.61178 17.8333 3 16.1917 3 14.1667C3 12.498 4.09438 11.0897 5.59198 10.6457C5.65562 10.6268 5.7 10.5675 5.7 10.5C5.7 7.46243 8.11766 5 11.1 5C14.0823 5 16.5 7.46243 16.5 10.5C16.5 10.5582 16.5536 10.6014 16.6094 10.5887C16.8638 10.5306 17.1284 10.5 17.4 10.5C19.3882 10.5 21 12.1416 21 14.1667C21 16.1917 19.3882 17.8333 17.4 17.8333'
                  stroke='var(--ui-kit-color-secondary-fore)'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                ></path>
              </g>
            </svg>

            <span className={clsx(customStyles.uploadImageText)}>
              Upload an image
            </span>
          </label>
          <input
            ref={inputRef}
            id='file-upload'
            type='file'
            name='myImage'
            onChange={(event) => {
              if (!event || !event.target || !event.target.files) return;
              const src = URL.createObjectURL(event.target.files[0]);
              const img = new Image();
              img.src = src;
              img.style.opacity = '0';
              img.onload = () => {
                const aspectRatio = img.width / img.height;
                img.width = 100;
                img.height = 100 / aspectRatio;
                document.body.appendChild(img);

                const base64 = convertImageToBase64(img);
                dispatch({
                  type: 'ADD_IMAGE_ELEMENT',
                  imgElement: img,
                  src: base64,
                });

                inputRef.current!.value = '';
              };
            }}
          />
        </div>
      )}

      {/*<div style={{ marginTop: "1.5rem" }}>*/}
      {/*  <Button*/}
      {/*    variant="secondary"*/}
      {/*    stretch*/}
      {/*    onClick={() => {*/}
      {/*      dispatch({ type: "ADD_TEXT_ELEMENT", text: "Your Text" });*/}
      {/*      setAutoEditText(autoEditText + 1);*/}
      {/*    }}*/}
      {/*  >*/}
      {/*    Add text*/}
      {/*  </Button>*/}
      {/*</div>*/}

      {/*Test fonts*/}
      {/*<div*/}
      {/*  style={{ fontSize: "2rem" }}*/}
      {/*  className={clsx(customStyles.pixelifySans)}*/}
      {/*>*/}
      {/*  Hello world*/}
      {/*</div>*/}

      {/* Spacing */}
      <MenuSpacingControl />

      {/*Pattern & background*/}
      <div>
        {/*Pattern*/}
        <Text size='medium' alignment='start' variant='bold'>
          Pattern
        </Text>

        <div
          style={{
            width: '100%',
            display: 'flex',
            marginTop: '0.5rem',
            marginLeft: '0.235rem',
          }}
        >
          <div
            style={{
              marginRight: '1.5rem',
              borderRadius: '0.5rem',
              outline:
                appState.placement === 'full-drop'
                  ? '3px solid var(--ui-kit-color-border-active)'
                  : '1px solid var(--ui-kit-color-border)',
              maxWidth: '60px',
              maxHeight: '60px',
              overflow: 'hidden',
              cursor: 'pointer',
            }}
            onClick={() => {
              context.dispatch({
                type: 'UPDATE_EDITOR_PROPERTIES',
                properties: { placement: 'full-drop' },
              });
            }}
          >
            <img
              src={FullDrop}
              alt='full drop'
              width='60px'
              height='60px'
              style={{ objectFit: 'cover' }}
            />
          </div>
          <div
            style={{
              marginRight: '1.5rem',
              borderRadius: '0.5rem',
              outline:
                appState.placement === 'half-drop'
                  ? '3px solid var(--ui-kit-color-border-active)'
                  : '1px solid var(--ui-kit-color-border)',
              maxWidth: '60px',
              maxHeight: '60px',
              overflow: 'hidden',
              cursor: 'pointer',
            }}
            onClick={() => {
              context.dispatch({
                type: 'UPDATE_EDITOR_PROPERTIES',
                properties: { placement: 'half-drop' },
              });
            }}
          >
            <img
              src={HalfDrop}
              alt='half drop'
              width='60px'
              height='60px'
              style={{ objectFit: 'cover' }}
            />
          </div>
          <div
            style={{
              borderRadius: '0.5rem',
              outline:
                appState.placement === 'brick'
                  ? '3px solid var(--ui-kit-color-border-active)'
                  : '1px solid var(--ui-kit-color-border)',
              maxWidth: '60px',
              maxHeight: '60px',
              overflow: 'hidden',
              cursor: 'pointer',
            }}
            onClick={() => {
              context.dispatch({
                type: 'UPDATE_EDITOR_PROPERTIES',
                properties: { placement: 'brick' },
              });
            }}
          >
            <img
              src={Brick}
              alt='brick'
              width='60px'
              height='60px'
              style={{ objectFit: 'cover' }}
            />
          </div>
        </div>
      </div>

      {/*Background*/}
      <div
        style={{
          marginTop: '1.5rem',
          position: 'relative',
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Text size='medium' alignment='start' variant='bold'>
          Background color
        </Text>

        <div style={{ position: 'relative' }}>
          <ColorSelector
            color={appState.backgroundColor}
            onChange={(color) => {
              try {
                context.dispatch({
                  type: 'UPDATE_EDITOR_PROPERTIES',
                  properties: { backgroundColor: color },
                });
              } catch (error: any) {
                console.log('error set background');

                context.dispatch({
                  type: 'UPDATE_EDITOR_PROPERTIES',
                  properties: { backgroundColor: '#ffffff' },
                });
              }
            }}
          />
        </div>
      </div>

      {/* Preview */}
      <div style={{ marginTop: '1.5rem' }}>
        <Text size='medium' alignment='start' variant='bold'>
          Preview
        </Text>

        <div style={{ marginTop: '1rem' }}>
          {appState.elements.length > 0 && (
            <div id='repeat-canvas-container'>{repeatCanvasPreviewWindow}</div>
          )}

          {appState.elements.length === 0 && (
            <div
              style={{
                height: '300px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  backgroundImage: `url(${TransparentBackground})`,
                  objectFit: 'cover',
                  objectPosition: 'center',
                  backgroundRepeat: 'repeat',
                  backgroundSize: 'contain',
                  borderRadius: '0.5rem',
                }}
              ></div>
            </div>
          )}
        </div>
      </div>

      {/*Options*/}
      <div
        style={{
          marginTop: '1.5rem',
        }}
      >
        <div>
          <Text>Zoom</Text>
          <div style={{ marginTop: '-0.5rem' }}>
            <Slider
              defaultValue={zoom}
              max={4}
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
          <div style={{ marginTop: '-0.5rem' }}>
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
          <div style={{ marginTop: '-0.5rem' }}>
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

      {/* Transparent */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div
          onClick={async () => {
            if (!user?.premiumAccess) {
              await requestUpgrade();
            }
          }}
        >
          <Checkbox
            label='Transparent Background'
            onChange={async (value, checked) => {
              if (!user?.premiumAccess) {
                await requestUpgrade();
              } else {
                setTransparentBackground(checked);
              }
            }}
            disabled={!user?.premiumAccess}
          />
        </div>
        <div style={{ marginLeft: '0.5rem' }}>
          {user?.premiumAccess ? (
            <PremiumFilledIcon />
          ) : (
            <PremiumFilledGoldIcon />
          )}
        </div>
      </div>

      {/* rest of menu tab */}
      {/*<Menu zoom={zoom} finalResoluton={finalResoluton} />*/}

      {/*--------------------------*/}
      <div id='menu1'>
        {/*<div style={{ display: "none" }}>{repeatCanvasDownload}</div>*/}
        <div style={{ display: 'none' }}>{tilableCanvas}</div>
        <div style={{ display: 'none' }}>{repeatedCanvas}</div>

        {/*Action buttons*/}
        <div
          style={{
            marginTop: '2rem',
            display: 'flex',
            flexDirection: 'column',
            rowGap: '1rem',
          }}
        >
          {/*<div className={clsx(customStyles.addToDesignTextWrapper)}>*/}
          {/*  <Button*/}
          {/*    variant="primary"*/}
          {/*    type="button"*/}
          {/*    stretch*/}
          {/*    onClick={addToCanvas}*/}
          {/*    disabled={*/}
          {/*      appState.elements.length === 0 ||*/}
          {/*      addToCanvasAndAssets ||*/}
          {/*      addToCanvasAndAssetsHigh*/}
          {/*    }*/}
          {/*    loading={addImageToCanvas}*/}
          {/*  >*/}
          {/*    Add to Tilable Image*/}
          {/*  </Button>*/}
          {/*</div>*/}

          <div className={clsx(customStyles.addToDesignTextWrapper)}>
            <Button
              variant='primary'
              type='button'
              stretch
              onClick={() =>
                handleUploadToAwsAndAddToCanvas({ useUploadToAwsFn: false })
              }
              disabled={
                appState.elements.length === 0 ||
                addImageToCanvas ||
                addToCanvasAndAssets
              }
              loading={addToCanvasAndAssetsHigh}
            >
              Add to background
            </Button>
          </div>

          <div className={clsx(customStyles.addToDesignTextWrapper)}>
            <Button
              variant='secondary'
              type='button'
              stretch
              onClick={addToCanvas}
              disabled={
                appState.elements.length === 0 ||
                addImageToCanvas ||
                addToCanvasAndAssetsHigh ||
                !user?.premiumAccess
              }
              loading={addToCanvasAndAssets}
            >
              {user?.premiumAccess
                ? 'Save pattern tile'
                : 'Upgrade to Add Image'}
            </Button>
          </div>
        </div>

        <div>
          <p
            style={{
              textAlign: 'center',
              display: 'flex',
              justifyContent: 'center',
              fontSize: '12px',
            }}
            className={clsx(customStyles.updatedWrapper)}
          >
            <span style={{ marginRight: '0.5rem' }}>
              Help us improve the app
            </span>
            <Text size='small' variant='bold'>
              <Link
                href={`https://www.patterned.ai/canva-feedback?uemail=${
                  user?.loginMethod === 'gmail' ? user.email : ''
                }`}
                requestOpenExternalUrl={async () => {
                  await requestOpenExternalUrl({
                    url: `https://www.patterned.ai/canva-feedback?uemail=${
                      user?.loginMethod === 'gmail' ? user.email : ''
                    }`,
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
