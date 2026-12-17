// Logs only the HTTP status and a short message: the axios error object
// holds the request (headers and the customer's order body).
export const handleRequest = async (request) => {
  try {
    const response = await request();
    return response.data;
  } catch (error) {
    const status = error?.response?.status ?? "network error";
    console.error(`API request failed (${status})`);
    throw error;
  }
};
