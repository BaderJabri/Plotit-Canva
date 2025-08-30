import { addNativeElement, getCurrentPageContext } from "@canva/design";
import { createPatternImage } from "./drawImage";
import { upload } from "@canva/asset";
import { setCurrentPageBackground } from "@canva/design";

// NOTE: NEED TO REFACTOR
export const addImageToWhiteBoard = async (
  url: string,
  zoom: number,
  tab?: string,
  position?: "fill" | "center"
) => {
  // Get white board dimensions
  const context = await getCurrentPageContext();

  // Request for the pattern
  try {
    let newImage: any;

    // get the url for the canva canvas
    if (tab !== "createTab") {
      newImage = await createPatternImage(
        context.dimensions?.width || 2400,
        context.dimensions?.height || 2400,
        url,
        zoom
      );
    } else {
      newImage = url;
    }

    if (tab === "createTab") {
      if (position === "fill") {
        await addNativeElement({
          type: "IMAGE",
          ref: newImage,
          top: 0,
          left: 0,
          width: context.dimensions?.width || 2400,
          height: context.dimensions?.height || 2400,
        });
      } else {
        await addNativeElement({
          type: "IMAGE",
          ref: newImage,
          rotation: 0,
        });
      }

      return;
    }

    await addNativeElement({
      type: "IMAGE",
      dataUrl: newImage,
      top: 0,
      left: 0,
      width: context.dimensions?.width || 2400,
      height: context.dimensions?.height || 2400,
    });
  } catch (error) {
    // console.log("Error add Image.", error);
  }
};
