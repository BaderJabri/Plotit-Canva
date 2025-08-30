import * as React from "react";

/*Libs*/
import mixpanel from "../libs/mixpanel";

/*Styles*/
import clsx from "clsx";
import customStyles from "styles/custom.css";

/*Icons*/
import { BsPlus, BsArrowRepeat } from "react-icons/bs";
import { LuPlus, LuMinus } from "react-icons/lu";

/*Types*/
import { getRandomPrompts } from "../helpers";

/*Context*/
import { ImagesContext } from "../context/images.context";
import { UserContext } from "../context/user.context";
import { useState } from "react";

interface GeneratePatternInputsProps {
  setNumberOfImages: React.Dispatch<React.SetStateAction<number>>;
}

export const GeneratePatternInputs = ({
  setNumberOfImages,
}: GeneratePatternInputsProps) => {
  const [generatedARandomPattern, setGeneratedARandomPattern] =
    React.useState(false);

  const {
    prompt,
    setPrompt,
    isGeneratingImages,
    numberOfImages,
    promptErrorState,
    setPromptErrorState,
  } = React.useContext(ImagesContext);
  const { canvaId, user } = React.useContext(UserContext);

  const [userClicksOnTextInput, setUserClicksOnTextInput] = useState(false);

  const handleChangeNumberOfImages = (action: "plus" | "minus") => {
    if (action === "plus" && numberOfImages < 4) {
      setNumberOfImages((prevValue) => prevValue + 2);
    } else if (action === "minus" && numberOfImages > 2) {
      setNumberOfImages((prevValue) => prevValue - 2);
    }
  };

  const handlePromptChange = (e) => {
    if (prompt.length + 1) {
      setPromptErrorState(false);
    }

    setPrompt(e.target.value);
  };

  const handleGenerateRandomPrompt = async () => {
    /*Get Random Prompt*/
    const randomPrompt = getRandomPrompts();
    setPrompt(randomPrompt);
    setGeneratedARandomPattern(true);
    setPromptErrorState(false);

    await mixpanel.track(
      `Canva${
        (user?.loginMethod === "gmail" ? user?.uid : user?.canvaId)
          ? "User"
          : "Guest"
      }ClicksOn${
        prompt?.length > 0 ? "TryAnotherPrompt" : "TryAnExamplePrompt"
      }Button`,
      {
        distinct_id: user?.loginMethod === "gmail" ? user?.uid : user?.canvaId,
        userId: user?.loginMethod === "gmail" ? user?.uid : user?.canvaId,
        canvaUserId: user?.canvaId || canvaId,
        prompt: randomPrompt,
      }
    );
  };

  return (
    <>
      {/*Textarea*/}
      <div
        className={clsx(customStyles.textAreaCustomWrapper)}
        style={{
          borderColor: promptErrorState
            ? "#ed002d"
            : userClicksOnTextInput
            ? "rgba(139, 61, 255, 0.8)"
            : "",
        }}
      >
        <textarea
          className={clsx(customStyles.textArea, customStyles.textAreaCustom)}
          name="pattern"
          id="pattern"
          required
          placeholder="Describe your pattern elements, colors and background..."
          value={prompt}
          onChange={handlePromptChange}
          onClick={() => setUserClicksOnTextInput(true)}
          onBlur={() => setUserClicksOnTextInput(false)}
          cols={5}
          style={{
            overflowY: "auto",
            height: "9rem",
            paddingTop: "8px",
            paddingLeft: "12px",
            paddingRight: "6px",
            width: "94%",
          }}
        ></textarea>

        <div className={customStyles.textAreaTryAgainBtn}>
          <button
            className={clsx(customStyles.tryExampleBtn)}
            onClick={handleGenerateRandomPrompt}
            disabled={isGeneratingImages}
            style={{
              cursor: isGeneratingImages ? "not-allowed" : "pointer",
            }}
          >
            <span
              style={{
                fontWeight: "400",
                fontSize: "1.5rem",
              }}
            >
              {generatedARandomPattern ? "Try another" : "Try an example"}
            </span>
            <span>
              {generatedARandomPattern ? (
                <BsArrowRepeat size={28} />
              ) : (
                <BsPlus size={28} />
              )}
            </span>
          </button>
        </div>
      </div>

      {/*Number of images*/}
      <div>
        <p
          style={{
            marginBottom: "1rem",
            fontSize: "1.5rem",
          }}
        >
          Number of images
        </p>
        <div
          className={customStyles.leftPadding}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "var(--ui-kit-color-surface)",
            padding: "1rem 0.6rem",
            border: "1px solid rgb(111 111 111)",
            borderRadius: "4px",
          }}
        >
          <span>
            <LuMinus
              style={{
                width: "2rem",
                height: "2rem",
                cursor: numberOfImages === 2 ? "not-allowed" : "pointer",
                opacity: numberOfImages === 2 ? "50%" : "100%",
              }}
              color={numberOfImages === 2 ? "rgb(111 111 111)" : "inherit"}
              onClick={() => handleChangeNumberOfImages("minus")}
            />
          </span>
          <span style={{ fontSize: "1.8rem" }}>{numberOfImages}</span>
          <span>
            <LuPlus
              style={{
                width: "2rem",
                height: "2rem",
                cursor: numberOfImages === 4 ? "not-allowed" : "pointer",
                opacity: numberOfImages === 4 ? "50%" : "100%",
              }}
              color={numberOfImages === 4 ? "rgb(111 111 111)" : "inherit"}
              onClick={() => handleChangeNumberOfImages("plus")}
            />
          </span>
        </div>
      </div>
    </>
  );
};
