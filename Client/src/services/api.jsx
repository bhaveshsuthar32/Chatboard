
// import axios from "axios";

// const api = axios.create({
//   baseURL: "http://localhost:4000/api",
//   headers: {
//     "Content-Type": "application/json",
//   },
// });

// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem("accessToken");

//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }

//   return config;
// });

// export default api;




  import axios from "axios";

  const api = axios.create({
    // baseURL: "http://localhost:4000",
    baseURL: "https://chatboard-kbng.vercel.app/",
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Request Interceptor
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem("accessToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });

  // Register API
  export const registerAPI = async (data) => {
    const response = await api.post("/api/register", data);
    return response.data;
  };

  // Login API
  export const loginAPI = async (data) => {
    const response = await api.post("/api/login", data);
    return response.data;
  };

  // Refresh Token API
  export const refreshTokenAPI = async (refreshToken) => {
    const response = await api.post("/api/refresh", {
      refreshToken,
    });

    return response.data;
  };


  // get user
  export const getAllUsersAPI = async () => {
    const response = await api.get("/api/users");
    return response.data;
  };

  export default api;
