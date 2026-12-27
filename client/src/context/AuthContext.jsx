import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

function readSavedAuth() {
  try {
    const saved = localStorage.getItem("auth");
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readSavedAuth);
  const [loggedOutByUser, setLoggedOutByUser] = useState(false);

  const saveAuth = (data) => {
    localStorage.setItem("auth", JSON.stringify(data));
    setAuth(data);
    setLoggedOutByUser(false); // Reset the logged-out state when saving auth
  };
  // merges fresh details (for example new settings) into the saved user
  const updateUser = (changes) => {
    setAuth((current) => {
      if (!current) return current;
      const next = { ...current, user: { ...current.user, ...changes } };
      localStorage.setItem("auth", JSON.stringify(next));
      return next;
    });
  };

   // pass true when the person pressed the Logout button
  const logout = (byUser = false) => {
    localStorage.removeItem("auth");
    setAuth(null);
    setLoggedOutByUser(byUser);
  };


  return (
    <AuthContext.Provider
      value={{ 
        user: auth?.user, 
        token: auth?.token, 
        loggedOutByUser,
        saveAuth,
        updateUser,
        logout,
     }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}