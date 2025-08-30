import axios from "axios";
import { auth } from "@canva/user";

export const getImageData = async (
  callId: string,
  uid: string,
  numberOfImages: number,
  img_width: number,
  callIdToken: string
) => {
  // Define the apu url
  const GET_IMAGE_DATA = `${BACKEND_HOST}/getImagesData?call_id=${callId}`;

  const token = await auth.getCanvaUserToken();

  // State
  let data;
  let isDataReceived = false;
  let maxTries = 100;

  try {
    let count = 0;

    return new Promise(async (resolve, reject) => {
      // Function to getImageData
      async function getData() {
        count++;

        let imagesData = undefined;

        try {
          const response = await axios.post(
            GET_IMAGE_DATA,
            { callIdToken },
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "request-source": "canva-app",
              },
            }
          );

          imagesData = await response.data;

          if (Object.keys(imagesData!).length) {
            isDataReceived = true;
            data = imagesData;
            resolve({ data, success: true });
          }
        } catch (error: any) {
          isDataReceived = true;

          if (error.response.data.restricted_content) {
            reject({
              message: error.response.data.error,
              restricted_content: error.response.data.restricted_content,
              success: false,
            });
          }

          reject({
            message:
              "Something went wrong, try again No credits were deducted.",
          });
        }
      }

      // loop to call getData function if the API didn't send the result
      while (!isDataReceived) {
        await getData();

        if (count >= maxTries) {
          reject({ message: "Max Tries exceeded." });
          break;
        }

        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    });
  } catch (error: any) {
    if (error.response.data.restricted_content) {
      return {
        message: error.response.data.error,
        restricted_content: error.response.data.restricted_content,
        success: false,
      };
    }

    return {
      data: [],
      success: false,
    };
  }
};
