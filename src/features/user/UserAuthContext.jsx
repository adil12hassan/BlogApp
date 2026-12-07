import { useEffect, useRef, useState } from "react";
import { userRequest } from "./userApi";

import { UserAuthContext } from "./useUserAuth";

export function UserAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const authVersion = useRef(0);

  useEffect(() => {
    let active = true;
    const initialAuthVersion = authVersion.current;
    userRequest("/users/me")
      .then((data) => {
        if (active && authVersion.current === initialAuthVersion)
          setUser(data.user || data);
      })
      .catch(() => {
        if (!active || authVersion.current !== initialAuthVersion) return;
        setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const expired = (event) => {
      if (event.detail.url.startsWith("/api/users/me")) {
        authVersion.current += 1;
        setUser(null);
      }
    };
    window.addEventListener("cwh:unauthorized", expired);
    return () => window.removeEventListener("cwh:unauthorized", expired);
  }, []);
  async function authenticate(path, credentials) {
    const data = await userRequest(path, {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    authVersion.current += 1;
    setUser(data.user || null);
    return data.user || null;
  }

  async function login(credentials) {
    return authenticate("/users/login", credentials);
  }

  async function register(credentials) {
    return authenticate("/users/register", credentials);
  }

  async function updateProfile(profile) {
    const data = await userRequest("/users/me", {
      method: "PUT",
      body: JSON.stringify(profile),
    });
    const updatedUser = data.user || data;
    setUser(updatedUser);
    return updatedUser;
  }

  async function logout() {
    await userRequest("/users/logout", { method: "POST" });
    authVersion.current += 1;
    setUser(null);
  }

  const value = { user, loading, login, register, updateProfile, logout };
  return (
    <UserAuthContext.Provider value={value}>
      {children}
    </UserAuthContext.Provider>
  );
}
