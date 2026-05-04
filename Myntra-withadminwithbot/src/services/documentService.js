// NEW FILE: src/services/documentService.js
import axiosInstance from "../api/axiosInstance";

const uploadDocument = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  // Override content-type for file upload (axiosInstance default is json)
  const config = {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  };

  try {
    const response = await axiosInstance.post(
      "/documents/upload",
      formData,
      config
    );
    return response.data;
  } catch (error) {
    console.error("Upload error:", error.response?.data || error.message);
    throw error;
  }
};

export default { uploadDocument };