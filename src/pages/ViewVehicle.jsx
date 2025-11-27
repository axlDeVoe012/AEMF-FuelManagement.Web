import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { handleError } from "../components/Common/SwalAlert";
import SidebarNavigationSlimDemo from "../components/Common/SidebarNavigationSlimDemo";
import { Badge } from "../components/ui/badge";
import { ArrowLeft, Edit, Car, Fuel, Activity, Wrench } from "lucide-react";
import TankCard from "../components/Cards/TankCard";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";

export default function ViewVehicle() {
  const { vin } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 1. Add state for Sidebar logic
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // 2. Add resize listener to handle mobile/desktop switching
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const fetchVehicle = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get(
          `https://localhost:7096/api/Vehicle/get-Vehicle?vin=${vin}`,
          {
            withCredentials: true,
            validateStatus: () => true,
          }
        );
        if (response.data.status) {
          setVehicle(response.data.vehicle);
        } else {
          setError(response.data.message || "Vehicle not found");
          handleError(response.data.message || "Vehicle not found");
        }
      } catch (error) {
        setError("Failed to connect to server");
        handleError("Failed to connect to server");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicle();
  }, [vin]);

  const getStatusBadgeVariant = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
      case "available":
        return "success";
      case "idle":
      case "on trip":
        return "destructive";
      case "maintenance":
      case "under maintenance":
        return "warning";
      default:
        return "default";
    }
  };

  return (
    <DynamicTwoPaneSidebar initialRole={sessionStorage.getItem("role")}>
      <div className="m-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-row justify-between items-start sm:items-center gap-3 mb-6">
            <button
              onClick={() => navigate(`/admin/vehicles`)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-[#291be9] to-[#020483] text-white rounded-full hover:shadow-lg transition-all font-poppins"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            {sessionStorage.getItem("role") !== "manager" && (
              <button
                onClick={() => navigate(`/admin/editvehicle/${vin}`)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-[#291be9] to-[#020483] text-white rounded-3xl hover:shadow-lg transition-all font-poppins"
              >
                <Edit className="h-4 w-4" />
                Edit Vehicle
              </button>
            )}
          </div>

          {/* Page Title */}
          <header>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-2 font-poppins">
              Vehicle Details
            </h1>
            <p className="mb-6 text-gray-700 font-poppins text-sm max-w-3xl">
              This page displays detailed information about the selected
              vehicle, including its basic details, fuel and capacity stats,
              usage status, and maintenance history. Use the edit button to
              update vehicle information.
            </p>
          </header>

          {/* Conditional Rendering for Content */}
          {loading ? (
            <div className="text-center py-20 text-gray-700 font-poppins">
              Loading vehicle details...
            </div>
          ) : error ? (
            <div className="text-center py-20 text-red-600 font-poppins font-semibold">
              {error}
            </div>
          ) : vehicle ? (
            <section className="bg-white rounded-2xl p-6 md:p-8 shadow-lg shadow-indigo-950">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-poppins text-gray-900">
                {/* Basic Info */}
                <div>
                  <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                    <Car className="h-5 w-5 text-[#4338CA]" />
                    Basic Information
                  </h2>
                  <p>
                    <span className="font-semibold">VIN:</span> {vehicle.vin}
                  </p>
                  <p>
                    <span className="font-semibold">Name:</span>{" "}
                    {vehicle.vehicleName}
                  </p>
                  <p>
                    <span className="font-semibold">Number Plate:</span>{" "}
                    {vehicle.numberPlate}
                  </p>
                  <p>
                    <span className="font-semibold">Category:</span>{" "}
                    {vehicle.category || "N/A"}
                  </p>
                  <p>
                    <span className="font-semibold">Type:</span>{" "}
                    {vehicle.vehicleType || "N/A"}
                  </p>
                </div>

                {/* Fuel */}
                <div>
                  <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                    <Fuel className="h-5 w-5 text-[#EC3D24]" />
                    Fuel & Capacity
                  </h2>
                  <p>
                    <span className="font-semibold">Fuel Level:</span>{" "}
                    {vehicle.fuelLevel}%
                  </p>
                  <p>
                    <span className="font-semibold">Fuel Type:</span>{" "}
                    {vehicle.fuelType || "N/A"}
                  </p>
                  <p>
                    <span className="font-semibold">Capacity:</span>{" "}
                    {vehicle.capacity} L
                  </p>
                  <p>
                    <span className="font-semibold">Consumption:</span>{" "}
                    {vehicle.consumption} L/100km
                  </p>
                </div>

                {/* Usage */}
                <div>
                  <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                    <Activity className="h-5 w-5 text-[#4338CA]" />
                    Usage & Status
                  </h2>
                  <p>
                    <span className="font-semibold">Distance Traveled:</span>{" "}
                    {vehicle.distanceTraveled} km
                  </p>
                  <p>
                    <span className="font-semibold">Mileage:</span>{" "}
                    {vehicle.mileage} km/L
                  </p>
                  <p>
                    <span className="font-semibold">Status:</span>{" "}
                    <Badge variant={getStatusBadgeVariant(vehicle.status)}>
                      {vehicle.status}
                    </Badge>
                  </p>
                  <p>
                    <span className="font-semibold">Assigned:</span>{" "}
                    <Badge
                      variant={vehicle.isAssigned ? "success" : "destructive"}
                    >
                      {vehicle.isAssigned ? "Yes" : "No"}
                    </Badge>
                  </p>
                </div>

                {/* Maintenance */}
                <div>
                  <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                    <Wrench className="h-5 w-5 text-[#EC3D24]" />
                    Maintenance
                  </h2>
                  <p>
                    <span className="font-semibold">
                      Last Maintenance Date:
                    </span>{" "}
                    {vehicle.lastMaintenanceDate
                      ? new Date(
                          vehicle.lastMaintenanceDate
                        ).toLocaleDateString()
                      : "N/A"}
                  </p>
                </div>
              </div>
            </section>
          ) : (
            <div className="text-center py-20 text-gray-700 font-poppins">
              No vehicle data available.
            </div>
          )}

          {/* Tank Overview */}
          {vehicle && (
            <section className="my-16">
              <TankCard
                tank={{
                  id: vehicle.vin,
                  type: vehicle.fuelType,
                  location: vehicle.vehicleName,
                  currentLevel: (vehicle.fuelLevel / 100) * vehicle.capacity,
                  capacity: vehicle.capacity,
                  avgConsumption: vehicle.consumption,
                  lastRefill: vehicle.lastMaintenanceDate,
                }}
                onClick={() =>
                  console.log("Tank clicked:", vehicle.vehicleName)
                }
              />
            </section>
          )}
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}
