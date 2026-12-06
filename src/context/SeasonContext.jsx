import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "sqrilizz:season-theme";

const SeasonContext = createContext({
  isSeason: false,
  toggleSeason: () => {},
});

function isHolidaySeason(date) {
  const month = date.getMonth();
  return month === 11 || (month === 0 && date.getDate() <= 15);
}

function getInitialSeason() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "on") return true;
    if (stored === "off") return false;
  } catch {}
  return isHolidaySeason(new Date());
}

export function SeasonProvider({ children }) {
  const [isSeason, setIsSeason] = useState(getInitialSeason);

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    const previous = meta.getAttribute("content");
    meta.setAttribute("content", isSeason ? "#0b1020" : "#09090b");
    return () => {
      if (previous) meta.setAttribute("content", previous);
    };
  }, [isSeason]);

  const toggleSeason = useCallback(() => {
    setIsSeason((current) => {
      const next = !current;
      try {
        localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
      } catch {}
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ isSeason, toggleSeason }),
    [isSeason, toggleSeason],
  );

  return (
    <SeasonContext.Provider value={value}>{children}</SeasonContext.Provider>
  );
}

export function useSeason() {
  return useContext(SeasonContext);
}

export function daysUntilNewYear(date = new Date()) {
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const target = new Date(date.getFullYear() + 1, 0, 1);
  return Math.max(0, Math.round((target - today) / 86400000));
}
