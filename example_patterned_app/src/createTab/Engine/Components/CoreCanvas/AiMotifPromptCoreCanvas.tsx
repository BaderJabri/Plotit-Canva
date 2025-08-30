import React from "react";
import { useContext, useState } from "react";
import { AppStateContext } from "../../../hooks/State";
import {
  AiOutlineLoading3Quarters,
  AiFillPlayCircle,
  AiFillCheckCircle,
} from "react-icons/ai";
import { AiGenerateRequest, convertToImageAsync } from "./CoreCanvasMenu";
import { AiMotifElement } from "../../types";
import "./AiMotifPromptCoreCanvas.css";
import { convertImageToBase64 } from "../../Logic/utils/imageToDataUrl";

export interface AiMotifPromptCoreCanvasProps {
  element: AiMotifElement;
}

export const AiMotifPromptCoreCanvas: React.FC<
  AiMotifPromptCoreCanvasProps
> = ({ element }) => {
  const appContext = useContext(AppStateContext)!;
  const { dispatch } = appContext;
  const id = element.id;
  const isGenerating = element.properties.status === "generating";
  const [prompt, setPrompt] = useState(element.properties.prompt);
  const canClickDone = element.properties.status !== "prompt";
  const handleGenerateClick = async () => {
    dispatch({
      type: "UPDATE_ELEMENT_PROPERTIES",
      id: id,
      properties: {
        properties: {
          ...element.properties,
          prompt: prompt,
          status: "generating",
        },
      },
      setSelection: true,
    });
    const result = await AiGenerateRequest(prompt);

    const img = await convertToImageAsync(result);

    dispatch({
      type: "UPDATE_ELEMENT_PROPERTIES",
      id: id,
      properties: {
        properties: {
          ...element.properties,
          imgElement: img,
          src: convertImageToBase64(img),
          prompt: prompt,
          status: "prompt",
          generatedCount: element.properties.generatedCount + 1,
        },
      },
      // IGNORE_STATE_SAVE: true,
      setSelection: true,
    });
  };

  const handleDoneClick = () => {
    dispatch({
      type: "CONVERT_SELECTED_AI_IMAGE_TO_NORMAL_IMAGE",
    });
  };

  return (
    <div className="AiMotifPromptCoreCanvas">
      <input
        type="textarea"
        disabled={isGenerating}
        value={prompt}
        style={{ fontSize: 10 }}
        placeholder="Prompt"
        onKeyDown={(event) => {
          event.stopPropagation();
        }}
        onChange={(event) => {
          if (!isGenerating) {
            const value = event.target.value;
            setPrompt(value);
            // dispatch({
            //     type: 'UPDATE_ELEMENT_PROPERTIES',
            //     id: id,
            //     properties: {
            //         properties: {
            //             ...element.properties,
            //             prompt: value,
            //         }
            //     },
            //     setSelection: true,
            // });
          }
        }}
      />
      <button disabled={isGenerating} onClick={handleGenerateClick}>
        Generate
        {isGenerating ? (
          <AiOutlineLoading3Quarters className="anim-rotation icon" />
        ) : (
          <AiFillPlayCircle className="icon" />
        )}
      </button>
      <button
        disabled={isGenerating || !canClickDone}
        onClick={handleDoneClick}
      >
        Done
        {isGenerating ? null : <AiFillCheckCircle className="icon" />}
      </button>
    </div>
  );
};
