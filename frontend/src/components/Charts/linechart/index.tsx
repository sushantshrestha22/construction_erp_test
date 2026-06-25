import React, { useEffect, useState } from "react";
import {
    LineChart as ReLineChart,
    Line,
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

interface LineChartProps {
    data: ChartDataPoint[];
    title?: string;
    color?: string;
    theme?: "light" | "dark";
}

const LineChart: React.FC<LineChartProps> = ({
    data,
    title = "Line Chart",
    color = "#4f46e5",
    theme = "light",
}) => {
    const [localTheme, setLocalTheme] = useState<"light" | "dark">((theme as "light" | "dark") ?? "light");
    const [animData, setAnimData] = useState(data);
    // sync with prop if it changes
    useEffect(() => {
        if (theme) setLocalTheme(theme);
    }, [theme]);
    useEffect(() => {
        const interval = setInterval(() => {
            setAnimData(prev =>
                prev.map(item => ({ ...item, value: Math.round(Math.random() * 100) }))
            );
        }, 2000);
        return () => clearInterval(interval);
    }, []);
    return (
        <div
            className={
                localTheme === "dark"
                    ? "p-4 bg-black/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20"
                    : "p-4 bg-white/10 backdrop-blur-xl rounded-xl shadow-lg border border-white/20"
            }
        >
            {/* Theme toggle button */}
            <button
                onClick={() => setLocalTheme(prev => (prev === "light" ? "dark" : "light"))}
                className="absolute top-2 right-2 px-2 py-1 text-xs bg-gray-700 text-white rounded"
            >
                {localTheme === "light" ? "Dark" : "Light"}
            </button>
            {title && (
                <h3 className={`text-center text-lg font-medium mb-2 ${localTheme === "dark" ? "text-white" : "text-gray-900"}`}>{title}</h3>
            )}

            <ResponsiveContainer width="100%" height={300}>
                <ReLineChart data={animData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={localTheme === "dark" ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"} />
                    <XAxis dataKey="name" stroke={localTheme === "dark" ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.7)"} />
                    <YAxis stroke={localTheme === "dark" ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.7)"} />
                    <Tooltip contentStyle={{ background: localTheme === "dark" ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.9)", border: "none" }} />
                    <Line type="monotone" dataKey="value" stroke={color} strokeWidth={3} dot={false} animationDuration={1500} isAnimationActive />
                </ReLineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default LineChart;
