import * as React from "react";

/*Context*/
import { ImagesContext } from "../context/images.context";
import { UserContext } from "../context/user.context";

/*Icons*/
import { BsArrowRepeat } from "react-icons/bs";

/*Components*/
import { Button } from "@canva/app-ui-kit";

interface ControlButtonsProps {
  requestState: string;
  generatePattern: () => void;
  startOver: () => void;
  handleLogin: () => void;
}

export const ControlButtons: React.FC<ControlButtonsProps> = ({
  requestState,
  generatePattern,
  startOver,
  handleLogin,
}) => {
  const { images, prompt, addImageLoading, isGeneratingImages } =
    React.useContext(ImagesContext);

  const { user } = React.useContext(UserContext);

  return (
    <>
      {/*Button to generate image*/}
      <div
        style={{
          marginTop: "24px",
        }}
      >
        <Button
          variant={images?.length > 0 ? "secondary" : "primary"}
          stretch={true}
          style={{
            maxWidth: "95%",
            marginInline: "auto",
            cursor:
              !prompt?.length ||
              requestState === "loading" ||
              addImageLoading ||
              isGeneratingImages
                ? "not-allowed"
                : "pointer",
            marginBottom: 0,
          }}
          loading={requestState === "loading"}
          onClick={generatePattern}
          disabled={addImageLoading || isGeneratingImages || !user}
        >
          {
            (images?.length > 0 ? (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  marginLeft: "-2.1rem",
                }}
              >
                <BsArrowRepeat size={19} style={{ marginRight: "0.5rem" }} />
                <span>Generate again</span>
              </div>
            ) : (
              <span style={{ color: "white" }}>Generate pattern</span>
            )) as any
          }
        </Button>
      </div>

      {/*Login Button: if the user not logged in*/}
      {/*{!user && (*/}
      {/*  <div*/}
      {/*    style={{*/}
      {/*      marginTop: "16px",*/}
      {/*    }}*/}
      {/*  >*/}
      {/*    <Button*/}
      {/*      variant="secondary"*/}
      {/*      stretch={true}*/}
      {/*      style={{*/}
      {/*        maxWidth: "95%",*/}
      {/*        marginInline: "auto",*/}
      {/*      }}*/}
      {/*      onClick={handleLogin}*/}
      {/*    >*/}
      {/*      Sign up or Sign in*/}
      {/*    </Button>*/}
      {/*  </div>*/}
      {/*)}*/}

      {/*Start over button*/}
      {images && images.length > 0 && (
        <div style={{ marginTop: "8px" }}>
          <Button
            variant="secondary"
            stretch={true}
            loading={requestState === "loading"}
            style={{
              cursor:
                !prompt?.length || requestState === "loading" || addImageLoading
                  ? "not-allowed"
                  : "pointer",
              maxWidth: "95%",
              marginInline: "auto",
            }}
            onClick={startOver}
            disabled={addImageLoading || isGeneratingImages}
          >
            Start over
          </Button>
        </div>
      )}
    </>
  );
};
