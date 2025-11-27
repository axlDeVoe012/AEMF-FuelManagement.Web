import { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import CustomTooltip from "../Common/CustomTooltip";

const ChartsSection = ({
  consumptionData = [],
  timeRange,
  onTimeRangeChange,
}) => {
  const processedData = useMemo(() => {
    if (!consumptionData || consumptionData.length === 0) return [];

    const groupedByDate = consumptionData.reduce((acc, item) => {
      const date = item.date.split("T")[0];
      if (!acc[date]) {
        acc[date] = { date };
      }
      acc[date].diesel = (acc[date].diesel || 0) + (item.diesel || 0);
      acc[date].petrol = (acc[date].petrol || 0) + (item.petrol || 0);
      return acc;
    }, {});

    return Object.values(groupedByDate).sort(
      (a, b) => new Date(a.date) - new Date(b.date)
    );
  }, [consumptionData]);

  return (
    <div className="bg-white rounded-xl shadow p-4 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-800">
          Fuel Consumption Trends
        </h2>
        <select
          className="text-sm border rounded-md px-2 py-1"
          value={timeRange}
          onChange={(e) =>
            onTimeRangeChange && onTimeRangeChange(e.target.value)
          }
        >
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={processedData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis hide={true} />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="diesel"
            stackId="1"
            stroke="#3B82F6"
            fill="#3B82F6"
            fillOpacity={0.6}
            name="Diesel"
          />
          <Area
            type="monotone"
            dataKey="petrol"
            stackId="1"
            stroke="#F59E0B"
            fill="#F59E0B"
            fillOpacity={0.6}
            name="Petrol"
          />
          <Legend />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ChartsSection;
