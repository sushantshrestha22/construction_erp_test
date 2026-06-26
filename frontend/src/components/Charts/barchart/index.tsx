import React, { useEffect, useState } from "react";
import {
    BarChart as ReBarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ResponsiveContainer,
} from "recharts";

export interface ChartDataPoint {
    name: string | number;
    value: number;
}

interface BarChartProps {
    data: ChartDataPoint[];
    title?: string;
    color?: string;
    theme?: "light" | "dark";
}

const BarChart: React.FC<BarChartProps> = ({
    data,
    title = "Bar Chart",
    color = "#f97316",
    theme = "light",
}) => {
    const [animData, setAnimData] = useState(data);
    const [localTheme, setLocalTheme] = useState<"light" | "dark">((theme as "light" | "dark") ?? "light");

    // Sync theme prop
    useEffect(() => {
        if (theme) setLocalTheme(theme);
    }, [theme]);

    // Animate data periodically
    useEffect(() => {
        const interval = setInterval(() => {
            setAnimData((prev) =>
                prev.map((item) => ({ ...item, value: Math.round(Math.random() * 100) }))
            );
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    const containerClass = localTheme === "dark"
        ? "relative p-4 bg-black/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20"
        : "relative p-4 bg-white/10 backdrop-blur-xl rounded-xl shadow-lg border border-white/20";
    const textColor = localTheme === "dark" ? "text-white" : "text-gray-900";
    const axisColor = localTheme === "dark" ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)";
    const tooltipBg = localTheme === "dark" ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.9)";

    return (
        <div className={containerClass}>
            {/* Theme toggle button */}
            <button
                onClick={() => setLocalTheme(prev => (prev === "light" ? "dark" : "light"))}
                className="absolute top-2 right-2 px-2 py-1 text-xs bg-gray-700 text-white rounded"
            >
                {localTheme === "light" ? "Dark" : "Light"}
            </button>
            {title && (
                <h3 className={`text-center text-lg font-medium mb-2 ${textColor}`}>{title}</h3>
            )}
            <ResponsiveContainer width="100%" height={300}>
                <ReBarChart data={animData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={axisColor} />
                    <XAxis dataKey="name" stroke={axisColor} />
                    <YAxis stroke={axisColor} />
                    <Tooltip contentStyle={{ background: tooltipBg, border: "none" }} />
                    <Bar dataKey="value" fill={color} animationDuration={1500} />
                </ReBarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default BarChart;
