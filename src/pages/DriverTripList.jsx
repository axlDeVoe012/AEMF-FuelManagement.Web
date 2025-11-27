import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Truck,
  MapPin,
  Calendar,
  User,
  Clock,
  Navigation,
} from "lucide-react";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";
import api from "../api/axios";

function DriverTripList() {
  const storedRole = "driver";
  const userEmail = sessionStorage.getItem("email") || "";

  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const fetchFullTripData = async () => {
      try {
        setLoading(true);

        const historyResponse = await api.post("/Trips/driver-history", {
          email: userEmail,
        });

        const historyData = historyResponse.data;

        if (!historyData || historyData.length === 0) {
          setTrips([]);
          setLoading(false);
          return;
        }

        const fullTripDetails = await Promise.all(
          historyData.map(async (historyItem) => {
            try {
              const vehicleResponse = await api.get(
                `/Vehicle/get-Vehicle?vin=${historyItem.vehicleId}`
              );

              const vehicleData = vehicleResponse.data.vehicle;

              if (
                !vehicleData ||
                !vehicleData.mountedDevice ||
                !vehicleData.mountedDevice.imei
              ) {
                throw new Error("No device attached to vehicle");
              }

              const imei = vehicleData.mountedDevice.imei;

              const deviceResponse = await api.get(
                `/FMC650Device/get-device?imei=${imei}`
              );
              const deviceData = deviceResponse.data;

              return {
                tripId: `TRIP-${historyItem.id}`,
                vehicle: historyItem.vehicleName || vehicleData.vehicleName,
                startLocation: `Lat: ${deviceData.latitude?.toFixed(
                  4
                )}, Lon: ${deviceData.longitude?.toFixed(4)}`,
                destination: "Destination Unknown",

                startDate: new Date(historyItem.startTime).toLocaleString(),
                endDate: historyItem.endTime
                  ? new Date(historyItem.endTime).toLocaleString()
                  : "Ongoing",

                status: historyItem.endTime
                  ? "Completed"
                  : deviceData.ignitionOn
                  ? "Ongoing"
                  : "Stopped",
                assignedby: "System",

                rawVehicleData: vehicleData,
                rawDeviceData: deviceData,
              };
            } catch (innerError) {
              console.warn(
                `Failed to load details for trip ${historyItem.id}`,
                innerError
              );
              return null;
            }
          })
        );

        setTrips(fullTripDetails.filter((t) => t !== null));
      } catch (error) {
        console.error("Error fetching driver trips chain:", error);
        setTrips([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFullTripData();
  }, [userEmail]);

  const activeTrips = trips.filter(
    (trip) => trip.status !== "Completed" && trip.status !== "Cancelled"
  );

  const getStatusStyle = (status) => {
    switch (status) {
      case "Ongoing":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "Completed":
        return "bg-green-100 text-green-700 border-green-200";
      case "Stopped":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  return (
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      <div className="m-6 font-poppins text-slate-800">
        <div className="max-w-7xl mx-auto">
          {/* Modern Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors mb-2 group"
              >
                <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                <span className="text-sm font-medium">Back to Dashboard</span>
              </button>
              <h1 className="text-3xl font-bold text-slate-900">
                My Assignments
              </h1>
              <p className="text-slate-500 mt-1">
                Manage your active trips and view schedule details.
              </p>
            </div>

            <div className="bg-white px-4 py-2 rounded-full shadow-sm border border-slate-200 flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  activeTrips.length > 0
                    ? "bg-green-500 animate-pulse"
                    : "bg-gray-400"
                }`}
              ></div>
              <span className="text-sm font-semibold text-slate-700">
                {activeTrips.length} Active Trip
                {activeTrips.length !== 1 && "s"}
              </span>
            </div>
          </div>

          {/* Content Area */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-64 bg-slate-200 rounded-2xl animate-pulse"
                ></div>
              ))}
            </div>
          ) : activeTrips.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
              <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="h-8 w-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">
                No Active Trips
              </h3>
              <p className="text-slate-500">
                You are currently not assigned to any active trips.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {activeTrips.map((trip) => (
                <div
                  key={trip.tripId}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden"
                >
                  {/* Top Colored Bar */}
                  <div
                    className={`h-1.5 w-full ${
                      trip.status === "Ongoing" ? "bg-amber-500" : "bg-blue-500"
                    }`}
                  ></div>

                  <div className="p-6">
                    {/* Card Header */}
                    <div className="flex justify-between items-start mb-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                          <Truck className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm">
                            {trip.vehicle}
                          </h3>
                          <p className="text-xs text-slate-500 font-mono">
                            {trip.tripId}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusStyle(
                          trip.status
                        )}`}
                      >
                        {trip.status}
                      </span>
                    </div>

                    {/* Visual Timeline */}
                    <div className="relative pl-2 space-y-6 mb-6">
                      {/* Connecting Line */}
                      <div className="absolute left-[15px] top-2 bottom-8 w-0.5 bg-slate-200 border-l border-dashed border-slate-300"></div>

                      {/* Start Point */}
                      <div className="relative flex gap-4">
                        <div className="w-3 h-3 rounded-full border-2 border-indigo-600 bg-white z-10 mt-1.5 shrink-0"></div>
                        <div>
                          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-0.5">
                            Current Location
                          </p>
                          <p className="text-sm font-semibold text-slate-800 leading-snug">
                            {trip.startLocation}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-500">
                            <Calendar className="h-3 w-3" />
                            {trip.startDate}
                          </div>
                        </div>
                      </div>

                      {/* End Point */}
                      <div className="relative flex gap-4">
                        <div className="w-3 h-3 rounded-full border-2 border-amber-500 bg-white z-10 mt-1.5 shrink-0"></div>
                        <div>
                          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-0.5">
                            Status
                          </p>
                          <p className="text-sm font-semibold text-slate-800 leading-snug">
                            {trip.destination}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-500">
                            <Clock className="h-3 w-3" />
                            {trip.endDate}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Footer Info */}
                    <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                      {trip.assignedby && (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center">
                            <User className="h-3 w-3 text-slate-500" />
                          </div>
                          <span className="text-xs text-slate-500">
                            By:{" "}
                            <span className="font-medium text-slate-700">
                              {trip.assignedby}
                            </span>
                          </span>
                        </div>
                      )}

                      <button className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold flex items-center gap-1 transition-colors">
                        Details <Navigation className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}

export default DriverTripList;
