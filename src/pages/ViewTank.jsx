import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { handleError } from "../components/Common/SwalAlert";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";
import { Badge } from "../components/ui/badge";
import { ArrowLeft, Edit, Fuel, Activity } from "lucide-react";
import TankCard from "../components/Cards/TankCard";

export default function ViewTank() {
  const navigate = useNavigate();
  const { tankId } = useParams();
  const [tank, setTank] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const storedRole = sessionStorage.getItem("role");

  useEffect(() => {
    fetchTank();
  }, [tankId]);

  const fetchTank = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(
        `https://localhost:7096/api/Tank/GetTankBy?tankId=${tankId}`,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        setTank(response.data.result);
      } else {
        setError(response.data.message || "Failed to fetch tank");
        handleError(response.data.message);
      }
    } catch (err) {
      setError("Failed to connect to server");
      handleError("Failed to connect to server");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      <div className="m-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-row justify-between items-start sm:items-center gap-3 mb-6">
            <button
              onClick={() => navigate("/tanks")}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-[#291be9] to-[#020483] text-white rounded-full hover:shadow-lg transition-all font-poppins"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            {storedRole === "admin" && (
              <button
                onClick={() => navigate(`/edit-tank/${tank.tankID}`)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-[#291be9] to-[#020483] text-white rounded-3xl hover:shadow-lg transition-all font-poppins"
              >
                <Edit className="h-4 w-4" />
                Edit Tank
              </button>
            )}
          </div>

          {/* Page Title */}
          <header>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-2 font-poppins">
              Tank Details
            </h1>
            <p className="mb-6 text-gray-700 font-poppins text-sm max-w-3xl">
              This page displays detailed information about the selected tank,
              including its basic details, fuel and capacity stats, and
              transponder status. Use the edit button to update tank
              information.
            </p>
          </header>

          {/* Conditional Rendering for Content */}
          {loading ? (
            <div className="text-center py-20 text-gray-700 font-poppins">
              Loading tank details...
            </div>
          ) : error || !tank ? (
            <div className="text-center py-20 text-red-600 font-poppins font-semibold">
              {error || "Tank not found"}
            </div>
          ) : (
            <>
              <section className="bg-white rounded-2xl p-6 md:p-8 shadow-lg shadow-indigo-950">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-poppins text-gray-900">
                  <div>
                    <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                      <Fuel className="h-5 w-5 text-[#4338CA]" />
                      Basic Information
                    </h2>
                    <p>
                      <span className="font-semibold">Tank ID:</span>{" "}
                      {tank.tankID}
                    </p>
                    <p>
                      <span className="font-semibold">Location:</span>{" "}
                      {tank.location}
                    </p>
                    <p>
                      <span className="font-semibold">Tank Type:</span>{" "}
                      {tank.tankType}
                    </p>
                    <p>
                      <span className="font-semibold">Fuel Type:</span>{" "}
                      {tank.fuelType}
                    </p>
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                      <Activity className="h-5 w-5 text-[#EC3D24]" />
                      Capacity & Consumption
                    </h2>
                    <p>
                      <span className="font-semibold">Capacity:</span>{" "}
                      {tank.capacity} Liters
                    </p>
                    <p>
                      <span className="font-semibold">Daily Consumption:</span>{" "}
                      {tank.dailyConsumption} Liters
                    </p>
                    <p>
                      <span className="font-semibold">Transponder Status:</span>{" "}
                      <Badge
                        variant={
                          tank.transponder?.isLinked ? "success" : "destructive"
                        }
                      >
                        {tank.transponder?.isLinked ? "Linked" : "Not Linked"}
                      </Badge>
                    </p>
                    {tank.transponder?.isLinked && (
                      <p>
                        <span className="font-semibold">
                          Transponder Serial:
                        </span>{" "}
                        {tank.transponder?.serialNumber}
                      </p>
                    )}
                    {tank.transponder?.isLinked && (
                      <p>
                        <span className="font-semibold">Transponder Type:</span>{" "}
                        {tank.transponder?.sensorType}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* Tank Overview */}
              <section className="my-16">
                <TankCard
                  tank={{
                    id: tank.tankID,
                    type: tank.fuelType,
                    location: tank.location,
                    capacity: tank.capacity,
                    currentLevel: tank.fuelLevel || tank.currentLevel || 0,
                    avgConsumption: tank.dailyConsumption || 0,
                  }}
                  onClick={() => {}}
                />
              </section>
            </>
          )}
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}
