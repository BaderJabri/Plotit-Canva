import { startOver } from "./startOver";
import { auth } from "@canva/user";

export const logout = async (
  setUser,
  setImages,
  setPrompt,
  setNumberOfImages,
  setImageZoom,
  setSelectedImage,
  errorMessage,
  setErrorMessage,
  setStyle,
  setCallId,
) => {
  const token = await auth.getCanvaUserToken();
  fetch(`${BACKEND_HOST}/logout`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
    .then(() => {
      setUser(null);
      localStorage.removeItem("u-id");
      startOver(
        setImages,
        setPrompt,
        setNumberOfImages,
        setImageZoom,
        setSelectedImage,
        errorMessage,
        setErrorMessage,
        setStyle,
        setCallId,
      );
    })
    .catch((error) => {
      // console.log({ error });
    });
};
