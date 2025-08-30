import * as React from "react";

/*Types*/
import { ImagesContext } from "../context/images.context";
import { ImagePreview } from "./ImagePreview";

export const GeneratedImages: React.FC = () => {
  const { selectedImage, setSelectedImage, imageZoom, images } =
    React.useContext(ImagesContext);

  React.useEffect(() => {
    if (images[0].imgUrl) {
      setSelectedImage(images[0].imgUrl);
    }
  }, []);

  return (
    <>
      {/*Selected Image Preview*/}
      <ImagePreview
        selectedImage={selectedImage}
        imageZoom={imageZoom}
        tab="generate"
      />
    </>
  );
};
