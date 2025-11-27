import axios from "axios";

const API_URL = "/auth/";;

// register user
const register = async (userData) => {
  console.log("=== AUTH SERVICE REGISTER ===");
  console.log("Sending userData:", userData);

  const response = await axios.post(API_URL + "register", userData, {
    headers: {
      "Content-Type": "application/json",
    },
  });

  console.log("✅ Response received:", response.data);

  if (response.data) {
    localStorage.setItem("user", JSON.stringify(response.data));
  }

  return response.data;
};

const login = async (userData) => {
  const response = await axios.post(API_URL + "login", userData, {
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (response.data) {
    localStorage.setItem("user", JSON.stringify(response.data));
  }

  return response.data;
};

// Logout user
const logout = () => localStorage.removeItem("user");

const authService = {
  register,
  login,
  logout,
};

export default authService;
