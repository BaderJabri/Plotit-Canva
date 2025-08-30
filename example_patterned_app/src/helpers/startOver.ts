export const startOver = (
  setImages,
  setPrompt,
  setNumberOfImages,
  setImageZoom,
  setSelectedImage,
  errorMessage,
  setErrorMessage,
  setStyle,
  setCallId
) => {
  setImages([]);
  setPrompt("");
  setNumberOfImages(2);
  setImageZoom(80);
  setSelectedImage("");
  setStyle(undefined);
  setCallId("");
  if (errorMessage?.length > 0) {
    setErrorMessage("");
  }
};
