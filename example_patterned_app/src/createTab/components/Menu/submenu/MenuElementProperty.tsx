import React, { useContext, useEffect, useState } from "react";
import { AppStateContext } from "../../../hooks/State";
import { TextElement } from "../../../Engine/types";
import { FONT_FAMILY } from "../../../data/constants";
import {
  FaAlignCenter,
  FaAlignLeft,
  FaAlignRight,
  FaBold,
} from "react-icons/fa";
import * as fabric from "fabric";
import { SketchPicker } from "react-color";
import customMenuElementProperty from "./MenuElementProperty.css";
import clsx from "clsx";
import { findFonts } from "@canva/asset";
import { ColorSelector, NumberInput, Select } from "@canva/app-ui-kit";
import { requestFontSelection } from "@canva/asset";
import "styles/custom.css";

export type MenuElementPropertyProps = {};

export const MenuElementProperty: React.FC<MenuElementPropertyProps> = (
  _props
) => {
  const context = useContext(AppStateContext)!;
  const state = context.appState;
  const selectedElement = state.selectedElementId;
  const element = state.elements.find(
    (element) => element.id === selectedElement
  );
  let render: any = null;
  switch (element?.type) {
    case "text": {
      render = <TextElementProperty editorElement={element as TextElement} />;
      break;
    }
    // case "ai-motif": {
    //     render = <AiMotifElementProperty editorElement={element as AiMotifElement} />;
    //     break;
    // }
  }
  if (render) {
    return <div className="element-property">{render}</div>;
  } else {
    return null;
  }
};

export type TextElementPropertyProps = {
  editorElement: TextElement;
};

const ALIGNMENT_ICONS = {
  left: FaAlignLeft,
  center: FaAlignCenter,
  right: FaAlignRight,
};

export const TextElementProperty: React.FC<TextElementPropertyProps> = (
  props
) => {
  const context = useContext(AppStateContext)!;
  const {
    color: originalColor,
    properties: { fontFamily, fontSize, textAlign, fontWeight },
  } = props.editorElement;
  const [inputFontSize, setInputFontSize] = useState(fontSize);
  const [color, setColor] = useState("#333333");

  useEffect(() => {
    setColor("#333333");
  }, []);

  const aligmnentOptions = ["left", "center", "right"] as const;

  // const [canvaRecommendedFonts, setCanvaRecommendedFonts] = useState<any>([]);

  // useEffect(() => {
  //   const getRecommendedFonts = async () => {
  //     const { fonts } = await findFonts();
  //     console.log({ fonts });
  //
  //     setCanvaRecommendedFonts(fonts);
  //
  //     for (const font of fonts) {
  //       console.log(font.name);
  //     }
  //   };
  //
  //   getRecommendedFonts();
  // }, []);

  return (
    <div
      className={clsx(customMenuElementProperty.menuElementPropertiesWrapper)}
    >
      {/*Font weight*/}
      <div className={clsx(customMenuElementProperty.actionWrapper)}>
        <h3>Font weight:</h3>
        <div className={clsx(customMenuElementProperty.actionWrapperActions)}>
          <span
            className={clsx(
              fontWeight === "normal" &&
                customMenuElementProperty.actionWrapperActiveAction
            )}
            onClick={() => {
              context.dispatch({
                type: "UPDATE_ELEMENT_PROPERTIES",
                id: props.editorElement.id,
                properties: {
                  ...props.editorElement.properties,
                  properties: {
                    fontWeight: "normal",
                    text:
                      (props.editorElement.fabricObject as fabric.Text)?.text ??
                      props.editorElement.properties.text,
                  },
                },
                setSelection: true,
              });
            }}
          >
            Normal
          </span>
          <span
            className={clsx(
              fontWeight === "bold" &&
                customMenuElementProperty.actionWrapperActiveAction
            )}
            onClick={() => {
              context.dispatch({
                type: "UPDATE_ELEMENT_PROPERTIES",
                id: props.editorElement.id,
                properties: {
                  ...props.editorElement.properties,
                  properties: {
                    fontWeight: "bold",
                    text:
                      (props.editorElement.fabricObject as fabric.Text)?.text ??
                      props.editorElement.properties.text,
                  },
                },
                setSelection: true,
              });
            }}
          >
            Bold
          </span>
        </div>
      </div>

      {/*Text alignment*/}
      <div className={clsx(customMenuElementProperty.actionWrapper)}>
        <h3>Text alignment:</h3>
        <div className={clsx(customMenuElementProperty.actionWrapperActions)}>
          {aligmnentOptions.map((alignment) => {
            const Icon = ALIGNMENT_ICONS[alignment];
            return (
              <Icon
                key={alignment}
                className={clsx(
                  textAlign === alignment &&
                    customMenuElementProperty.actionWrapperActiveAction
                )}
                onClick={() => {
                  context.dispatch({
                    type: "UPDATE_ELEMENT_PROPERTIES",
                    id: props.editorElement.id,
                    properties: {
                      ...props.editorElement.properties,
                      properties: {
                        textAlign: alignment,
                        text:
                          (props.editorElement.fabricObject as fabric.Text)
                            ?.text ?? props.editorElement.properties.text,
                      },
                    },
                    setSelection: true,
                  });
                }}
              />
            );
          })}
        </div>
      </div>

      {/*<div>*/}
      {/*  <button*/}
      {/*    onClick={async () => {*/}
      {/*      const fontResponse = await requestFontSelection();*/}
      {/*      console.log(fontResponse.font.ref);*/}

      {/*      context.dispatch({*/}
      {/*        type: "UPDATE_ELEMENT_PROPERTIES",*/}
      {/*        id: props.editorElement.id,*/}
      {/*        properties: {*/}
      {/*          ...props.editorElement.properties,*/}
      {/*          properties: {*/}
      {/*            text:*/}
      {/*              (props.editorElement.fabricObject as fabric.Text)?.text ??*/}
      {/*              props.editorElement.properties.text,*/}
      {/*            fontFamily: fontResponse.font.ref,*/}
      {/*          },*/}
      {/*        },*/}
      {/*        setSelection: true,*/}
      {/*      });*/}
      {/*    }}*/}
      {/*  >*/}
      {/*    select font*/}
      {/*  </button>*/}
      {/*</div>*/}

      {/*Font family*/}
      {/*TODO: UNCOMMENT WHEN THERE IS A SOLUTION FOR THE FONT FAMILY BUG*/}

      {/*<div className={clsx(customMenuElementProperty.actionWrapper)}>*/}
      {/*  <h3>Font family:</h3>*/}

      {/*  <div className={clsx(customMenuElementProperty.actionWrapperSelect)}>*/}
      {/*    <Select*/}
      {/*      options={canvaRecommendedFonts.map(*/}
      {/*        (font: { name: string; ref: string }) => ({*/}
      {/*          label: font.name,*/}
      {/*          value: font.ref,*/}
      {/*          id: font.ref,*/}
      {/*        })*/}
      {/*      )}*/}
      {/*      onChange={(value) => {*/}
      {/*        console.log({ value });*/}
      {/*        context.dispatch({*/}
      {/*          type: "UPDATE_ELEMENT_PROPERTIES",*/}
      {/*          id: props.editorElement.id,*/}
      {/*          properties: {*/}
      {/*            ...props.editorElement.properties,*/}
      {/*            properties: {*/}
      {/*              text:*/}
      {/*                (props.editorElement.fabricObject as fabric.Text)?.text ??*/}
      {/*                props.editorElement.properties.text,*/}
      {/*              fontFamily: value,*/}
      {/*            },*/}
      {/*          },*/}
      {/*          setSelection: true,*/}
      {/*        });*/}
      {/*      }}*/}
      {/*    />*/}
      {/*  </div>*/}
      {/*</div>*/}

      {/*<div>*/}
      {/*  <select*/}
      {/*    value={fontFamily}*/}
      {/*    onChange={(event) => {*/}
      {/*      console.log(event.target.value as string);*/}

      {/*      context.dispatch({*/}
      {/*        type: "UPDATE_ELEMENT_PROPERTIES",*/}
      {/*        id: props.editorElement.id,*/}
      {/*        properties: {*/}
      {/*          ...props.editorElement.properties,*/}
      {/*          properties: {*/}
      {/*            text:*/}
      {/*              (props.editorElement.fabricObject as fabric.Text)?.text ??*/}
      {/*              props.editorElement.properties.text,*/}
      {/*            fontFamily: event.target.value as any,*/}
      {/*          },*/}
      {/*        },*/}
      {/*        setSelection: true,*/}
      {/*      });*/}
      {/*    }}*/}
      {/*  >*/}
      {/*    {FONT_FAMILY.map((fontFamily) => {*/}
      {/*      return (*/}
      {/*        <option key={fontFamily} value={fontFamily}>*/}
      {/*          {fontFamily}*/}
      {/*        </option>*/}
      {/*      );*/}
      {/*    })}*/}
      {/*  </select>*/}
      {/*</div>*/}

      {/*Color*/}

      <div className={clsx(customMenuElementProperty.actionWrapper)}>
        <h3>Text Color:</h3>
        <div
          className={
            clsx()
            // customMenuElementProperty.actionWrapperActions,
          }
        >
          <div
            style={{
              position: "relative",
            }}
          >
            <ColorSelector
              color={color}
              onChange={(newColor) => {
                const fabricObject = props.editorElement.fabricObject;
                if (fabricObject instanceof fabric.Text) {
                  setColor(newColor);
                  fabricObject.set({ fill: newColor });
                  fabricObject.dirty = true;
                  fabricObject.canvas?.requestRenderAll();
                }
                context.dispatch({
                  type: "UPDATE_ELEMENT_PROPERTIES",
                  id: props.editorElement.id,
                  properties: {
                    ...props.editorElement.properties,
                    color: newColor,
                    properties: {
                      text:
                        (props.editorElement.fabricObject as fabric.Text)
                          ?.text ?? props.editorElement.properties.text,
                    },
                  },
                  setSelection: true,
                });
              }}
            />
          </div>
        </div>
      </div>

      {/*Font size*/}

      <div className={clsx(customMenuElementProperty.actionWrapper)}>
        <h3 style={{ width: "100%" }}>Font size:</h3>
        <div>
          <NumberInput
            decrementAriaLabel="Decrement font size"
            defaultValue={inputFontSize}
            hasSpinButtons
            incrementAriaLabel="Increment font size"
            step={1}
            maxLength={3}
            // onChange={handleFontSizeChange}
            onChange={(value) => {
              if (value) {
                setInputFontSize(value);
              }
            }}
            onChangeComplete={(value) => {
              if (value) {
                context.dispatch({
                  type: "UPDATE_ELEMENT_PROPERTIES",
                  id: props.editorElement.id,
                  properties: {
                    ...props.editorElement.properties,
                    properties: {
                      fontSize: value,
                    },
                  },
                  setSelection: true,
                });
              }
            }}
          />
        </div>
      </div>
    </div>
  );
};


// AiMotifElementProperty with prompt and generate button

// export type AiMotifElementPropertyProps = {
//     editorElement: AiMotifElement;
// };

// export const AiMotifElementProperty: React.FC<AiMotifElementPropertyProps> = (props) => {
//     const context = useContext(AppStateContext)!;
//     const { prompt } = props.editorElement.properties;
//     const [text, setText] = useState(prompt);
//     const [isGenerating, setIsGenerating] = useState(false);

//     return (
//         <div className="ai-motif-element-property">
//             <div>
//                 <label>Prompt</label>
//                 <input
//                     type="text"
//                     disabled={isGenerating}
//                     value={text}
//                     placeholder="Create a red flower"
//                     onChange={(event) => {
//                         if (!isGenerating)
//                             setText(event.target.value);
//                     }}
//                 />
//             </div>
//             <div>
//                 <button
//                     disabled={isGenerating}
//                     onClick={async () => {
//                         setIsGenerating(true);
//                         const result = await AiGenerateRequest(text);

//                         const img = await convertToImageAsync(result);

//                         context.dispatch({
//                             type: 'UPDATE_ELEMENT_PROPERTIES',
//                             id: props.editorElement.id,
//                             properties: {
//                                 ...props.editorElement.properties,
//                                 properties: {
//                                     imgElement: img,
//                                     prompt: text,
//                                 }
//                             },
//                             setSelection: true,
//                         });
//                     }}
//                 >
//                     Generate
//                 </button>
//             </div>
//         </div>
//     );
// }



