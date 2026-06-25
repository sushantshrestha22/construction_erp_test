import React, { useEffect, useState } from "react";
import {
    PieChart as RePieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

export interface ChartDataPoint {
    name: string | number;
    value: number;
}

interface PieChartProps {
    data: ChartDataPoint[];
    title?: string;
    /** Array of colors for slices */
    colors?: string[];
    theme?: "light" | "dark";
}

const defaultColors = ["#c600f7", "#f97316", "#10b981", "#ef4444", "#6366f1"];

const PieChart: React.FC<PieChartProps> = ({
    data,
    title = "Pie Chart",
    colors = defaultColors,
    theme = "light",
}) => {
    // Local theme state for toggle
    const [localTheme, setLocalTheme] = useState<"light" | "dark">(
        (theme as "light" | "dark") ?? "light"
    );

    useEffect(() => {
        if (theme) setLocalTheme(theme);
    }, [theme]);

    // Animated data
    const [animData, setAnimData] = useState(data);
    useEffect(() => {
        const interval = setInterval(() => {
            setAnimData((prev) =>
                prev.map((item) => ({ ...item, value: Math.round(Math.random() * 100) }))
            );
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    const containerClass =
        localTheme === "dark"
            ? "p-4 bg-black/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/20"
            : "p-4 bg-white/10 backdrop-blur-xl rounded-xl shadow-lg border border-white/20";
    const tooltipBg = localTheme === "dark" ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.9)";

    return (
        <div className={containerClass}>
            {/* Theme toggle button */}
            <button
                onClick={() =>
                    setLocalTheme((prev) => (prev === "light" ? "dark" : "light"))
                }
                className="absolute top-2 right-2 px-2 py-1 text-xs bg-gray-700 text-white rounded"
            >
                {localTheme === "light" ? "Dark" : "Light"}
            </button>

            {title && (
                <h3 className={`text-center text-lg font-medium mb-2 ${localTheme === "dark" ? "text-white/80" : "text-gray-900"}`}>
                    {title}
                </h3>
            )}
            <ResponsiveContainer width="100%" height={300}>
                <RePieChart>
                    <Tooltip
                        contentStyle={{ background: tooltipBg, border: "none" }}
                    />
                    <Pie
                        data={animData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        fill={colors[0]}
                        animationDuration={1500}
                    >
                        {animData.map((entry, index) => (
                            <Cell
                                key={`cell-${index}`}
                                fill={colors[index % colors.length]}
                            />
                        ))}
                    </Pie>
                </RePieChart>
            </ResponsiveContainer>
        </div>
    );
};

export default PieChart;
