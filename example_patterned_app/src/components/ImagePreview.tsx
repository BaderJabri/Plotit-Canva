import * as React from "react";
import { addImageToWhiteBoard } from "../helpers";
import { getCurrentPageContext } from "@canva/design";
import { ImagesContext } from "../context/images.context";
import { FiMinus, FiPlus } from "react-icons/fi";
import { Button, Slider } from "@canva/app-ui-kit";
import { isMobile, isDesktop } from "react-device-detect";
import { UserContext } from "../context/user.context";
import mixpanel from "../libs/mixpanel";
import { Grid } from "@canva/app-ui-kit";

interface ImagePreviewProps {
  selectedImage: string;
  imageZoom: number;
  tab: "generate" | "gallery";
  setShowImagePreview?: (status: boolean) => void;
}

export const ImagePreview = ({
  selectedImage,
  imageZoom,
  tab,
  setShowImagePreview,
}: ImagePreviewProps) => {
  const { setAddImageLoading, addImageLoading, images, setSelectedImage } =
    React.useContext(ImagesContext);
  const { user, canvaId } = React.useContext(UserContext);
  const [zoom, setZoom] = React.useState(imageZoom);

  const handleScaleChange = (e, action) => {
    if (!action.length) {
      const value = +e.target.value;
      setZoom(value);
      return;
    }

    if (action === "minus") {
      setZoom((prev) => Math.max(10, prev - 1));
    } else if (action === "plus") {
      setZoom((prev) => Math.min(100, prev + 1));
    }
  };

  const handleScaleChangeSlider = (e) => {
    // if (!action.length) {
    //   const value = +e.target.value;
    //   return;
    // }
    setZoom(e);

    // if (action === "minus") {
    //   setZoom((prev) => Math.max(10, prev - 1));
    // } else if (action === "plus") {
    //   setZoom((prev) => Math.min(100, prev + 1));
    // }
  };

  const longClickTimerRef = React.useRef<any>(null);
  const requestFrameRef = React.useRef<any>(null);

  const handleMouseDown = (action) => {
    longClickTimerRef.current = setTimeout(() => {
      longClickTimerRef.current = requestAnimationFrame(() => {
        performZoom(action);
      });
    }, 500);
  };

  const handleMouseUp = () => {
    clearTimeout(longClickTimerRef.current);
    cancelAnimationFrame(requestFrameRef.current);
  };

  const performZoom = (action) => {
    if (action === "minus") {
      setZoom((prev) => {
        if (prev > 10) {
          return prev - 1;
        }
        return prev;
      });
    } else if (action === "plus") {
      setZoom((prev) => {
        if (prev < 140) {
          return prev + 1;
        }
        return prev;
      });
    }

    if (zoom !== 0 && zoom !== 100) {
      requestFrameRef.current = requestAnimationFrame(() => {
        performZoom(action);
      });
    }
  };

  const handleAddImageToCanvas = async () => {
    setAddImageLoading(true);
    await addImageToWhiteBoard(selectedImage, zoom, "preview");

    // Get white board dimensions
    const context = await getCurrentPageContext();
    const canvasWidth = context.dimensions?.width || "whiteboard";
    const canvasHeight = context.dimensions?.height || "whiteboard";

    mixpanel.track("Canva user adds images to canvas", {
      distinct_id: user?.uid && user?.uid,
      userId: user?.uid,
      canvaUserId: user?.canvaId || canvaId,
      image: selectedImage,
      zoomLevel: zoom,
      canvasWidth,
      canvasHeight,
    });
    setAddImageLoading(false);
  };

  const handleHideImagePreview = () => {
    if (setShowImagePreview) {
      setShowImagePreview(false);

      mixpanel.track("Canva user close image preview", {
        distinct_id: user?.uid && user?.uid,
        userId: user?.uid,
        canvaUserId: user?.canvaId || canvaId,
      });
    }
  };

  const handleChangeImages = (image) => {
    setSelectedImage(image);

    mixpanel.track("Canva user changes preview image", {
      distinct_id: user?.uid && user?.uid,
      userId: user?.uid,
      canvaUserId: user?.canvaId || canvaId,
      image,
    });
  };

  return (
    <div
      style={{
        width:
          tab === "gallery"
            ? isDesktop
              ? "100%"
              : isMobile
              ? "100%"
              : "80%"
            : "100%",
        maxWidth: "100%",
        backgroundColor: "var(--ui-kit-color-surface)!important",
        paddingBottom: "1rem",
      }}
    >
      <div
        style={{
          backgroundImage: `url(${selectedImage})`,
          backgroundRepeat: "repeat",
          backgroundSize: `${+zoom}%`,
          width: "100%",
          maxWidth: "100%",
          height: "40vh",
          marginBlock: tab === "gallery" ? "1rem" : "",
          backgroundPosition: "center",
          objectFit: "cover",
          objectPosition: "center",
          cursor: "pointer",
        }}
        onClick={handleAddImageToCanvas}
      ></div>

      <div
        style={{
          width: "100%",
          marginBlock: "0.7rem",
          display: "flex",
          background: "var(--ui-kit-color-surface)",
        }}
      >
        <span
          onMouseDown={() => handleMouseDown("minus")}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onClick={(e) => handleScaleChange(e, "minus")}
          style={{ cursor: "pointer" }}
        >
          <FiMinus size={24} />
        </span>
        {/*<div style={{ width: "100%" }}>*/}
        {/*  <Slider*/}
        {/*    min={30}*/}
        {/*    max={140}*/}
        {/*    step={1}*/}
        {/*    value={zoom}*/}
        {/*    onChange={(e) => handleScaleChangeSlider(e)}*/}
        {/*  />*/}
        {/*</div>*/}
        <input
          type="range"
          max={140}
          min={30}
          step={1}
          value={zoom}
          onChange={(e) => handleScaleChange(e, "")}
          style={{ flex: 1, cursor: "pointer" }}
        />
        <span
          onMouseDown={() => handleMouseDown("plus")}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onClick={(e) => handleScaleChange(e, "plus")}
          style={{ cursor: "pointer" }}
        >
          <FiPlus size={24} />
        </span>
      </div>

      {/*Generated Images*/}
      {tab === "generate" && (
        <div style={{ marginBottom: "1.2rem", marginLeft: "1rem" }}>
          <Grid columns={3} spacingY={"2u"}>
            {images &&
              images.length > 0 &&
              images?.map((img, idx) => {
                return (
                  <img
                    key={idx}
                    src={img.imgUrl}
                    onClick={() => handleChangeImages(img.imgUrl)}
                    alt={img?.text}
                    style={{
                      cursor: "pointer",
                      opacity: selectedImage === img.imgUrl ? "100%" : "50%",
                      borderRadius: "0.5rem",
                      transition: "opacity 0.3s ease",
                      outlineStyle:
                        selectedImage === img.imgUrl ? "solid" : "none",
                      outlineWidth:
                        selectedImage === img.imgUrl ? "0.3rem" : "none",
                      outlineOffset:
                        selectedImage === img.imgUrl ? "0.4rem" : "none",
                      width: "90%",
                    }}
                  />
                );
              })}
          </Grid>
        </div>
      )}

      {/*Buttons for add the image to canvas or hide the preview (only for gallery tab)*/}
      {tab === "gallery" && (
        <div>
          <div style={{ marginTop: "0.5rem" }}>
            <Button
              variant="secondary"
              stretch={true}
              style={{
                maxWidth: "95%",
                marginInline: "auto",
                cursor: addImageLoading ? "not-allowed" : "pointer",
              }}
              onClick={handleHideImagePreview}
              disabled={addImageLoading}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div
        style={{
          marginBottom: tab === "generate" ? "2.3rem" : "",
          marginTop: tab === "gallery" ? "0.5rem" : "",
          width: tab === "gallery" ? "100%" : "100.7%",
          marginInline: "auto",
        }}
      >
        <Button
          variant="primary"
          stretch={true}
          loading={addImageLoading}
          style={{
            cursor: addImageLoading ? "not-allowed" : "pointer",
          }}
          onClick={handleAddImageToCanvas}
          disabled={addImageLoading}
        >
          <span style={{ color: "white" }}>Add to background</span>
        </Button>
      </div>
    </div>
  );
};
