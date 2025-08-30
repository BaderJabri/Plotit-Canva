import axios from "axios";

export const uploadToAws = async ({
  userId,
  file,
  token,
}: {
  file: File;
  token: string;
  userId: string;
}) => {
  const formData = new FormData();
  formData.append("uid", userId);
  formData.append("filename", file.name);
  formData.append("file", file);

  const response = await axios.post(`${BACKEND_HOST}/uploadToAws`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });

  const data = await response.data;
  // console.log({ data });
  if (data.status === 200) {
    return data.data;
  } else {
    // TODO: SHOW ALERT ERROR
    return;
  }
};
