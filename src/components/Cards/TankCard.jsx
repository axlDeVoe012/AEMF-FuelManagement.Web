import { calculateTankPercentage, getFuelTypeColor } from "../Common/helpers";
import { Fuel, MapPin } from "lucide-react";

const TankCard = ({ tank, onClick }) => {
  const percentage = calculateTankPercentage(tank);
  const barColor =
    percentage > 30 ? "#22C55E" : percentage > 15 ? "#F59E0B" : "#EC3D24";

  // Handle both avgConsumption and dailyConsumption for broader compatibility
  const consumption = tank.avgConsumption ?? tank.dailyConsumption ?? 0;
  const currentLevel = tank.currentLevel ?? tank.fuelLevel ?? 0;

  const estimatedDaysRemaining =
    consumption > 0 ? Math.floor(currentLevel / consumption) : "N/A";
  return (
    <div
      className="bg-white p-4 rounded-xl border hover:shadow-md transition-all cursor-pointer"
      onClick={() => onClick(tank)}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <Fuel className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">
              {tank.id || tank.tankID}
            </h3>
            <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
              <MapPin className="h-3.5 w-3.5 text-gray-400" />
              <span>{tank.location}</span>
            </div>
          </div>
        </div>
        <span
          className="px-2 py-1 rounded-full text-xs font-medium text-white"
          style={{
            backgroundColor: getFuelTypeColor(tank.type || tank.fuelType),
          }}
        >
          {tank.type || tank.fuelType}
        </span>
      </div>

      <div className="mb-2">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-gray-600">
            {currentLevel.toLocaleString()} / {tank.capacity.toLocaleString()} L
          </span>
          <span className="font-medium">{percentage.toFixed(0)}%</span>
        </div>
        <div className="w-full bg-gray-200 h-2 rounded-full">
          <div
            className="h-2 rounded-full transition-all duration-500"
            style={{ width: `${percentage}%`, backgroundColor: barColor }}
          />
        </div>
      </div>

      <div className="text-xs text-gray-600">
        <p>Avg: {consumption.toLocaleString()} L/day</p>
        <p>Est. days: {estimatedDaysRemaining}</p>
      </div>
    </div>
  );
};

export default TankCard;
