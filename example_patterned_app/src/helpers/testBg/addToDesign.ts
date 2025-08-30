import { addNativeElement, getCurrentPageContext } from "@canva/design";
import { upload } from "@canva/asset";
import { v4 as uuidv4 } from "uuid";
import { setCurrentPageBackground } from "@canva/design";

export const addToDesign = async (url: string) => {
  // Get white board dimensions
  const context = await getCurrentPageContext();

  try {
    let newImage: any;

    // const newImage = `data:image/png;base64,${data.base64Img}`;
    // console.log("newImage SIZE", newImage.length / 1000000);

    /*TODO: UNCOMMENT IT WITH THE CANVA TEAM FIX THE UPLOAD BUG*/

    // Uploading the media to Canva assets
    // const uploadImageId = uuidv4().split("-").join("");

    // const image = await upload({
    //   type: "IMAGE",
    //   id: uploadImageId,
    //   mimeType: "image/jpeg",
    //   url: newImage,
    //   thumbnailUrl: url,
    // });

    // await setCurrentPageBackground({
    //   asset: {
    //     type: "IMAGE",
    //     ref: image.ref,
    //   },
    // });

    /*TODO: COMMENT IT WHEN CANVA TEAM FIX THE UPLOAD BUG*/
    /*THE OLD WAY OF ADDING IMAGE TO CANVAS*/

    await addNativeElement({
      type: "IMAGE",
      dataUrl: url,
      top: 0,
      left: 0,
      width: context.dimensions?.width || 2400,
      height: context.dimensions?.height || 2400,
    });
  } catch (error) {
    // console.log({ error });
  }
};
