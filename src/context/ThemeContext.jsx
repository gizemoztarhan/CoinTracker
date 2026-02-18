import { useContext, useEffect } from "react";
import { useState } from "react";
import { createContext } from "react";

export const ThemeContext = createContext()

export const ThemeProvider = ({ children }) => {

    const [isDarkMode, setIsDarkMode] = useState(() => {
        const localTheme = localStorage.getItem("theme")
        if (localTheme) {
            return localTheme === "dark"
        }
        return window.matchMedia("(prefers-color-scheme: dark)").matches;
    })

    const toggleTheme = () => {
        setIsDarkMode((prev) => !prev);
    }

    useEffect(() => {
        const root = window.document.documentElement;
        if (isDarkMode) {
            root.classList.add("dark")
            localStorage.setItem("theme", "dark")
        } else {
            root.classList.remove("dark")
            localStorage.setItem("theme", "light")
        }
    }, [isDarkMode])

    return <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>{children}</ThemeContext.Provider>
}


export const useTheme = () => {
    const context = useContext(ThemeContext)
    if (context === undefined) {
        throw new Error("Provider ile sarmala")
    }

    return context
}