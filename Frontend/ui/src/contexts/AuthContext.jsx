import { createContext, useContext, useState, useEffect } from "react";
import io from "socket.io-client";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({
    userId: localStorage.getItem("userId") || null,
    role: localStorage.getItem("role") || null,
    token: localStorage.getItem("token") || null,
    isAuthenticated: !!localStorage.getItem("token"),
  });
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (auth.isAuthenticated && auth.userId) {
      const newSocket = io("http://localhost:5000", {
        withCredentials: true,
        transports: ["websocket"],
      });

      newSocket.on("connect", () => {
        console.log("Socket connected:", newSocket.id);
        newSocket.emit("join", auth.userId);
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
        setSocket(null);
      };
    }
  }, [auth.isAuthenticated, auth.userId]);

  const login = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("userId", data.userId);
    localStorage.setItem("role", data.role);
    setAuth({ ...data, isAuthenticated: true });
  };

  const logout = () => {
    localStorage.clear();
    if (socket) {
      socket.disconnect();
    }
    setAuth({ userId: null, role: null, token: null, isAuthenticated: false });
    setSocket(null);
  };

  return (
    <AuthContext.Provider value={{ auth, login, logout, socket }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);