import { ImageMimeType, upload } from "@canva/asset";
import { v4 as uuidv4 } from "uuid";
import { setCurrentPageBackground } from "@canva/design";

export const setAsBackground = async (url: string, type: string) => {
  // Request for the pattern
  try {
    // const newImage = `data:image/png;base64,${url}`;
    // console.log("newImage SIZE", newImage.length / 1000000);

    const uploadImageId = uuidv4().split("-").join("");

    const image = await upload({
      type: "IMAGE",
      id: uploadImageId,
      mimeType: `image/${type}` as any,
      url: url,
      thumbnailUrl: url,
    });

    await setCurrentPageBackground({
      asset: {
        type: "IMAGE",
        ref: image.ref,
      },
    });
  } catch (error) {
    // console.log({ error });
  }
};
