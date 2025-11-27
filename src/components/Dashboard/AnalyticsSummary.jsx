import {
  FuelIcon,
  TriangleAlertIcon,
  ChartNoAxesCombinedIcon,
  UsersIcon,
  TruckIcon,
} from "lucide-react";
const AnalyticsSummary = ({ analytics }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
      <div className="bg-white p-4 rounded-xl shadow">
        <div className="flex items-center">
          <div className="rounded-full bg-blue-100 p-3 mr-4">
            <span className="text-black text-xl">
              <FuelIcon className="w-6 h-6" />
            </span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-blue-700">
              {analytics.totalDiesel.toLocaleString()} L
            </h3>
            <p className="text-sm text-gray-600">Diesel Available</p>
            <p className="text-xs text-gray-500">
              Avg: {Math.round(analytics.avgDieselConsumption)} L/day
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow">
        <div className="flex items-center">
          <div className="rounded-full bg-yellow-100 p-3 mr-4">
            <span className="text-yellow-600 text-xl">
              <FuelIcon className="w-6 h-6" />
            </span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-yellow-700">
              {analytics.totalPetrol.toLocaleString()} L
            </h3>
            <p className="text-sm text-gray-600">Petrol Available</p>
            <p className="text-xs text-gray-500">
              Avg: {Math.round(analytics.avgPetrolConsumption)} L/day
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow">
        <div className="flex items-center">
          <div className="rounded-full bg-green-100 p-3 mr-4">
            <span className="text-black text-xl">
              <ChartNoAxesCombinedIcon className="w-6 h-6" />
            </span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-green-700">
              {analytics.totalFuelConsumption} L
            </h3>
            <p className="text-sm text-gray-600">Today's Consumption</p>
            <p className="text-xs text-gray-500">
              D: {analytics.dieselConsumption}L / P:{" "}
              {analytics.petrolConsumption}L
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow">
        <div className="flex items-center">
          <div className="rounded-full bg-red-100 p-3 mr-4">
            <span className="text-red-600/20 text-xl">
              <TriangleAlertIcon className="w-6 h-6 text-yellow-600" />
            </span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-red-700">
              {analytics.activeAlerts.length}
            </h3>
            <p className="text-sm text-gray-600">Active Alerts</p>
            <p className="text-xs text-gray-500">
              {analytics.lowFuelVehicles.length} low fuel vehicles
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow">
        <div className="flex items-center">
          <div className="rounded-full bg-purple-100 p-3 mr-4">
            <span className="text-purple-600 text-xl">
              <UsersIcon className="w-6 h-6" />
            </span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-purple-700">
              {analytics.totalUsers}
            </h3>
            <p className="text-sm text-gray-600">Total Users</p>
            <p className="text-xs text-gray-500">Active system users</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow">
        <div className="flex items-center">
          <div className="rounded-full bg-indigo-100 p-3 mr-4">
            <span className="text-indigo-600 text-xl">
              <TruckIcon className="w-6 h-6" />
            </span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-indigo-700">
              {analytics.totalVehicles}
            </h3>
            <p className="text-sm text-gray-600">Total Vehicles</p>
            <p className="text-xs text-gray-500">Fleet vehicles</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsSummary;
