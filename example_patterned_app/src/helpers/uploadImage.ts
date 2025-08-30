import { upload } from "@canva/asset";

export const uploadImage = async (url) => {
  const media = await upload({
    type: "IMAGE",
    mimeType: "image/png",
    id: String(Math.floor(Math.random() * 1000000000)),
    thumbnailUrl: url,
    url: `${url}`,
  });

  //  if (media.ref === "failed") {
  //    // TODO: handle error case
  //    throw new Error(`media upload failed due to: ${media.reason}`);
  //  }
  return media;
};
