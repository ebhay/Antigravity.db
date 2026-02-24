"use client";
import React from "react";
import { Moon, Sun } from "lucide-react";

interface ThemeSwitchProps {
    localTheme: "light" | "dark";
    setLocalTheme: (theme: "light" | "dark") => void;
    className?: string;
}

export default function ThemeSwitch({ localTheme, setLocalTheme, className }: ThemeSwitchProps) {
    return (
        <button
            onClick={() => setLocalTheme(localTheme === "light" ? "dark" : "light")}
            className={className}
        >
            {localTheme === "light" ? <Moon size={20} /> : <Sun size={20} />}
        </button>
    );
}
