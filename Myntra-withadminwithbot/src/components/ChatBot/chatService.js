import axiosInstance from "../../api/axiosInstance";

export const sendMessageToAI = async (question, sessionId , image = null) => {
  if (!sessionId) {
    throw new Error("sessionId is required");
  }

  try {
    // const response = await axiosInstance.post("/ai/chat/", {
    //   question: question.trim(),
    //   session_id: sessionId,
    // });


    const requestBody = {
      question: question.trim(),
      session_id: sessionId,
    };

    // Only add image if it exists
    if (image) {
      requestBody.image = image; // base64 string with data:image/... prefix
    }

    const response = await axiosInstance.post("/ai/chat/", requestBody);

    return response.data;

    return response.data; 
  } catch (error) {
    console.error("Chat error:", error.response?.data || error.message);
    throw error;
  }
};

export const mapSessionToUser = async (sessionId) => {
  if (!sessionId) return;

  try {
    const response = await axiosInstance.post("/ai/map-session/", {
      session_id: sessionId,
    });
    return response.data;
  } catch (error) {
    console.warn("Map session failed:", error);
    throw error;
  }
};

export const getChatHistory = async (sessionId) => {
  if (!sessionId) throw new Error("sessionId required");
  console.log("This is for the time for called");
  

  const response = await axiosInstance.get(`/chat/${sessionId}/`);
  return response.data;
};