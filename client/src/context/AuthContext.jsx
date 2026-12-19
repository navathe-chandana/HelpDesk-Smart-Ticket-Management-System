
import {
    createContext,
    useContext,
    useEffect,
    useState
  } from "react";
  
  import API from "../api/axios";
  
  const AuthContext = createContext();
  
  export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
  
    // Check whether the user is already logged in
    useEffect(() => {
      const checkUser = async () => {
        const token = localStorage.getItem("helpdesk_token");
  
        if (!token) {
          setLoading(false);
          return;
        }
  
        try {
          const response = await API.get("/auth/me");
          setUser(response.data.user);
        } catch (error) {
          localStorage.removeItem("helpdesk_token");
          setUser(null);
        } finally {
          setLoading(false);
        }
      };
  
      checkUser();
    }, []);
  
    // Login
    const login = async (email, password) => {
      const response = await API.post("/auth/login", {
        email,
        password
      });
  
      localStorage.setItem(
        "helpdesk_token",
        response.data.token
      );
  
      setUser(response.data.user);
  
      return response.data;
    };
  
    // Register
    const register = async (name, email, password) => {
      const response = await API.post("/auth/register", {
        name,
        email,
        password
      });
  
      localStorage.setItem(
        "helpdesk_token",
        response.data.token
      );
  
      setUser(response.data.user);
  
      return response.data;
    };
  
    // Logout
    const logout = () => {
      localStorage.removeItem("helpdesk_token");
      setUser(null);
    };
  
    return (
      <AuthContext.Provider
        value={{
          user,
          loading,
          login,
          register,
          logout
        }}
      >
        {children}
      </AuthContext.Provider>
    );
  };
  
  // Custom hook to access authentication
  export const useAuth = () => {
    return useContext(AuthContext);
  };
  