import { addNativeElement, getCurrentPageContext } from "@canva/design";
import { upload } from "@canva/asset";
import { setCurrentPageBackground } from "@canva/design";

// NOTE: NEED TO REFACTOR
export const addImageToWhiteBoard = async (
  url: string,
  zoom: number,
  tab?: string,
  position?: "fill" | "center"
) => {

    const context = await getCurrentPageContext();

    // deleted code

    await addNativeElement({
      type: "IMAGE",
      dataUrl: newImage,
      top: 0,
      left: 0,
      width: context.dimensions?.width || 2400,
      height: context.dimensions?.height || 2400,
    });
  } catch (error) {
    console.log("Error add Image.", error);
  }
};