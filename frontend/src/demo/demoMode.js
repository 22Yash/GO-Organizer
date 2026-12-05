const DEMO_MODE_KEY = "demoMode";
const USER_KEY = "user";

export const isDemo = () => {
  return sessionStorage.getItem(DEMO_MODE_KEY) === "true";
};

export const startDemo = () => {
  sessionStorage.setItem(DEMO_MODE_KEY, "true");
  sessionStorage.setItem(
    USER_KEY,
    JSON.stringify({
      userId: "demo-user",
      githubUsername: "demo-user",
    })
  );
};

export const exitDemo = () => {
  sessionStorage.removeItem(DEMO_MODE_KEY);
  sessionStorage.removeItem(USER_KEY);
};

export const getCurrentUser = () => {
  const raw = isDemo()
    ? sessionStorage.getItem(USER_KEY)
    : localStorage.getItem(USER_KEY);

  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};
