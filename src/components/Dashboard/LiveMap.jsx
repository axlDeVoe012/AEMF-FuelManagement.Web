import React, { useEffect, useRef, useState } from "react";
import L from "leaflet"; // Restored
import "leaflet/dist/leaflet.css"; // Restored
import { useTelemetry } from "../../hooks/useTelemetry"; // Restored
import ReactDOMServer from "react-dom/server"; // Fixed import
import "../ui/StrobingCircle.css"; // Restored
import {
  Car,
  Truck,
  Bus,
  Bike,
  Zap,
  Wrench,
  Hammer,
  Shovel,
  Cog,
  Tractor,
  Loader,
  Pickaxe,
  Fuel,
  Ambulance,
  Flame,
} from "lucide-react";
import api from "../../api/axios"; // Restored

// --- Helper function for unique color per vehicle (hash of IMEI) ---
const getVehicleColor = (imei) => {
  if (!imei) return "#808080"; // Default gray
  let hash = 0;
  for (let i = 0; i < imei.length; i++) {
    hash = imei.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 70%, 50%)`;
};

// --- Helper function for vehicle icons ---
const getVehicleIcon = (vehicleType) => {
  switch (vehicleType) {
    case "Car":
      return Car;
    case "Bus":
      return Bus;
    case "Truck":
      return Truck;
    case "Motorcycle":
      return Bike;
    case "Dump Truck":
      return Truck;
    case "Tipper Truck":
      return Truck;
    case "Water Bowser":
      return Truck;
    case "Fuel Truck":
      return Fuel;
    case "Excavator":
      return Hammer;
    case "Front-End Loader":
      return Loader;
    case "Bulldozer":
      return Hammer;
    case "Grader":
      return Hammer;
    case "Haul Truck":
      return Truck;
    case "Forklift":
      return Loader;
    case "Crane Truck":
      return Cog;
    case "Utility Vehicle (Bakkie)":
      return Car;
    case "Tractor":
      return Tractor;
    case "Scraper":
      return Shovel;
    case "Drill Rig":
      return Pickaxe;
    case "Shotcrete Machine":
      return Wrench;
    case "Concrete Mixer Truck":
      return Truck;
    case "Service Vehicle":
      return Wrench;
    case "Personnel Transport Vehicle":
      return Bus;
    case "Ambulance":
      return Ambulance;
    case "Fire Truck":
      return Flame;
    default:
      return Car;
  }
};

const LiveMap = () => {
  // --- Refs for map and markers ---
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const vehicleMapObjectsRef = useRef(new Map());

  // --- State for initial data load ---
  const [initialData, setInitialData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- State for sidebar ---
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // --- Use the REAL custom hook to get live data ---
  const { telemetryData, connectionStatus } = useTelemetry("/telemetryHub");

  // --- 1. Fetch Initial Vehicle State on Component Mount ---
  useEffect(() => {
    const fetchInitialVehicles = async () => {
      try {
        setIsLoading(true);
        // Using real 'api'
        const response = await api.get("/Vehicle/get-All-Vehicle", {
          withCredentials: true,
        });
        if (response.data && response.data.status) {
          setInitialData(response.data.vehicles || []);
        } else {
          throw new Error(
            response.data.message || "Invalid data format from API"
          );
        }
        setError(null);
      } catch (err) {
        console.error("Error fetching initial vehicle state:", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialVehicles();
  }, []);

  // --- 2. Initialize Map (UPDATED with Traffic Layer) ---
  useEffect(() => {
    // Removed 'leafletLoaded' check
    if (mapContainerRef.current && !mapRef.current) {
      // Using 'L' from import
      mapRef.current = L.map(mapContainerRef.current).setView(
        [-25.7461, 28.1881],
        10
      );

      const mapboxToken =
        "pk.eyJ1IjoiZnJhbmtsaW5zY3h0dCIsImEiOiJjbWN0cGljYTAwNnRvMmpxdTcyaDc5cW1lIn0.5zFaHVZEXoAb06dYHx8WOg";

      // Fixed Mapbox URLs (removed google search)
      const streetsLayer = L.tileLayer(
        "https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/{z}/{x}/{y}?access_token={accessToken}",
        {
          attribution:
            '© <a href="https://www.mapbox.com/about/maps/">Mapbox</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          tileSize: 512,
          zoomOffset: -1,
          accessToken: mapboxToken,
        }
      );

      const satelliteLayer = L.tileLayer(
        "https://api.mapbox.com/styles/v1/mapbox/satellite-streets-v12/tiles/{z}/{x}/{y}?access_token={accessToken}",
        {
          attribution:
            '© <a href="https://www.mapbox.com/about/maps/">Mapbox</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          tileSize: 512,
          zoomOffset: -1,
          accessToken: mapboxToken,
        }
      );

      const darkLayer = L.tileLayer(
        "https://api.mapbox.com/styles/v1/mapbox/dark-v11/tiles/{z}/{x}/{y}?access_token={accessToken}",
        {
          attribution:
            '© <a href="https://www.mapbox.com/about/maps/">Mapbox</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          tileSize: 512,
          zoomOffset: -1,
          accessToken: mapboxToken,
        }
      );
      
      const trafficLayer = L.tileLayer(
        "https://api.mapbox.com/styles/v1/mapbox/traffic-day-v2/tiles/{z}/{x}/{y}?access_token={accessToken}",
        {
          attribution:
            '© <a href="https://www.mapbox.com/about/maps/">Mapbox</a>',
          tileSize: 512,
          zoomOffset: -1,
          accessToken: mapboxToken,
        }
      );

      const baseMaps = {
        Streets: streetsLayer,
        Satellite: satelliteLayer,
        Dark: darkLayer,
      };

      const overlayMaps = {
        "Live Traffic": trafficLayer,
      };

      streetsLayer.addTo(mapRef.current);
      L.control
        .layers(baseMaps, overlayMaps, { position: "topright" })
        .addTo(mapRef.current);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []); // Removed leafletLoaded dependency

  // --- 3. Update/Create a Marker (Helper Function) ---
  const updateMapMarker = (vehicleData) => {
    // No window.L or !L check needed
    if (!mapRef.current) return;

    const isInitialLoad = !!vehicleData.mountedDevice;
    const device = isInitialLoad ? vehicleData.mountedDevice : vehicleData;

    if (!device) return;
    const { imei, latitude, longitude, speedKph } = device;
    if (!imei || latitude == null || longitude == null) return;

    const newLatLng = L.latLng(latitude, longitude);
    const color = getVehicleColor(imei);

    // Get data from correct source
    const numberPlate = vehicleData.numberPlate;
    const vehicleType = vehicleData.vehicleType;
    // Use the VIN from the correct object (device for telemetry, vehicleData for initial)
    const vin = isInitialLoad ? vehicleData.vin : device.vin; 
    const vehicleName = isInitialLoad ? vehicleData.vehicleName : null; // Only available on initial load
    const currentTrafficDelay = isInitialLoad
      ? "N/A"
      : device.currentTrafficDelay;

    const IconComponent = getVehicleIcon(vehicleType);
    
    // Using CSS classes from StrobingCircle.css
    const markerHtml = `
      <div class="vehicle-marker-container">
        <div class="strobing-ring" style="background-color: ${color};"></div>
        <div class="solid-marker" style="background-color: ${color};">
          <div class="vehicle-icon">${ReactDOMServer.renderToString(
            <IconComponent size={22} color="white" />
          )}</div>
        </div>
      </div>
    `;
    const customIcon = L.divIcon({
      html: markerHtml,
      className: "", // Use styles from CSS file, not 'vehicle-marker'
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    const popupContent = `
      <div class="flex flex-col p-1 font-sans text-sm gap-1">
        <div class="flex justify-between gap-4">
          <span class="font-bold text-gray-800">Vehicle:</span>
          <span class="font-medium">${
            vehicleName || // Use name from initial load
            (vehicleMapObjectsRef.current.get(imei)?.vehicleName || "N/A") // Or fall back to stored name
          }</span>
        </div>
        <div class="flex justify-between gap-4">
          <span class="font-bold text-gray-800">Plate:</span>
          <span class="font-mono px-2 py-0.5 bg-gray-200 rounded">${
            numberPlate || "N/A"
          }</span>
        </div>
         <div class="flex justify-between gap-4">
          <span class="font-bold text-gray-800">VIN:</span>
          <span class="font-mono text-xs">${vin || "N/A"}</span>
        </div>
        <div class="flex justify-between gap-4">
          <span class="font-bold text-gray-800">Type:</span>
          <span>${vehicleType || "N/A"}</span>
        </div>
        <div class="flex justify-between gap-4">
          <span class="font-bold text-gray-800">Speed:</span>
          <span>${
            speedKph != null ? speedKph.toFixed(0) + " kph" : "N/A"
          }</span>
        </div>
        <div class="flex justify-between gap-4">
          <span class="font-bold text-gray-800">Route Delay:</span>
          <span class="font-medium">${currentTrafficDelay || "N/A"}</span>
        </div>
      </div>
    `;

    if (vehicleMapObjectsRef.current.has(imei)) {
      // --- VEHICLE EXISTS: UPDATE IT ---
      const vehicle = vehicleMapObjectsRef.current.get(imei);

      // 1. Update Marker
      vehicle.marker.setLatLng(newLatLng);
      vehicle.marker.setIcon(customIcon);
      vehicle.marker.setPopupContent(popupContent);

      // 2. Update Polyline
      vehicle.path.push(newLatLng);
      vehicle.polyline.setLatLngs(vehicle.path);
    } else {
      // --- NEW VEHICLE: CREATE IT ---
      // 1. Create Marker
      const newMarker = L.marker(newLatLng, {
        icon: customIcon,
      }).addTo(mapRef.current);

      newMarker.bindPopup(popupContent);

      // --- ▼▼▼ RESTORED CLICK TO ZOOM ▼▼▼ ---
      newMarker.on("click", (e) => {
        const zoomLevel = 17; // Set your desired zoom level
        mapRef.current.flyTo(e.target.getLatLng(), zoomLevel);
      });
      // --- ▲▲▲ END OF CLICK HANDLER ▲▲▲ ---

      // 2. Create Polyline
      const newPath = [newLatLng];
      const newPolyline = L.polyline(newPath, {
        color: color,
        weight: 3,
        opacity: 0.7,
      }).addTo(mapRef.current);

      // 3. Store all objects in the ref
      vehicleMapObjectsRef.current.set(imei, {
        marker: newMarker,
        polyline: newPolyline,
        path: newPath,
        vehicleName: vehicleName, // Store the name for future popup updates
      });
    }
  };

  // --- 4. Populate Map with Initial Data ---
  useEffect(() => {
    // Removed leafletLoaded check
    if (!isLoading && initialData.length > 0) {
      initialData.forEach((vehicle) => {
        if (vehicle.mountedDevice) { // Ensure vehicle has device data
          updateMapMarker(vehicle);
        }
      });
    }
  }, [isLoading, initialData]); // Removed leafletLoaded dependency

  // --- 5. Update Map with Live Telemetry Data ---
  useEffect(() => {
    // Removed leafletLoaded check
    if (telemetryData) {
      updateMapMarker(telemetryData);
    }
  }, [telemetryData]); // Removed leafletLoaded dependency

  return (
    <div className="relative h-full w-full bg-gray-900">
      {/* Sidebar Toggle Button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="absolute top-3 left-12 z-[1000] bg-blue-600 opacity-30 hover:bg-blue-700 text-white p-2 rounded-md shadow-lg transition-colors"
        title="Toggle Vehicle List"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Sidebar */}
      {sidebarOpen && (
        <div className="absolute top-0 left-0 h-full w-80 bg-gray-800 shadow-xl z-[999] overflow-y-auto">
          <div className="p-4">
            <h3 className="text-white text-lg font-bold mb-4">Vehicle Fleet</h3>
            <div className="space-y-2">
              {initialData.map((vehicle) => {
                const imei = vehicle.mountedDevice?.imei;
                const color = imei ? getVehicleColor(imei) : "#808080";
                return (
                  <div
                    key={imei || vehicle.id}
                    className="bg-gray-700 p-3 rounded-lg cursor-pointer hover:bg-gray-600 transition-colors"
                    onClick={() => {
                      if (mapRef.current && vehicle.mountedDevice) {
                        const { latitude, longitude } = vehicle.mountedDevice;
                        mapRef.current.flyTo([latitude, longitude], 17);
                      }
                    }}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-4 h-4 rounded-full border-2 border-white"
                        style={{ backgroundColor: color }}
                      ></div>
                      <div className="flex-1">
                        <div className="text-white font-medium">{vehicle.vehicleName || "Unnamed Vehicle"}</div>
                        <div className="text-gray-300 text-sm">{vehicle.numberPlate}</div>
                        <div className="text-gray-400 text-xs">{vehicle.vehicleType}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-gray-900/80 backdrop-blur-sm">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <span className="text-white text-lg font-semibold">
              Loading vehicle data...
            </span>
          </div>
        </div>
      )}

      {/* Error Overlay */}
      {!isLoading && error && (
        <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-red-900/80 p-4 backdrop-blur-sm">
          <div className="text-center">
            <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <span className="text-white text-lg font-semibold">
              Error: {error}
            </span>
          </div>
        </div>
      )}

      {/* Connection Status */}
      <div className="absolute top-0 right-14 z-[1000] rounded-md bg-transparent px-3 py-1 text-sm font-medium shadow-lg border border-gray-700">
        {connectionStatus === "Connected" && (
          <span className="text-green-400">● Live Tracking</span>
        )}
        {connectionStatus === "Disconnected" && (
          <span className="text-red-400">● Disconnected</span>
        )}
        {connectionStatus === "Reconnecting..." && (
          <span className="text-yellow-400">● Reconnecting...</span>
        )}
        {connectionStatus === "Connection Failed" && (
          <span className="text-red-500">● Connection Failed</span>
        )}
      </div>

      {/* Map Controls */}
      <div className="absolute bottom-4 right-4 z-[1000] flex flex-col space-y-2">
        <button
          onClick={() => {
            if (mapRef.current) {
              mapRef.current.setView([-25.7461, 28.1881], 10);
            }
          }}
          className="bg-gray-800 hover:bg-gray-700 text-white p-2 rounded-md shadow-lg transition-colors"
          title="Reset View"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </button>
        <button
          onClick={() => {
            if (mapRef.current) {
              const bounds = L.latLngBounds([]);
              vehicleMapObjectsRef.current.forEach((vehicle) => {
                bounds.extend(vehicle.marker.getLatLng());
              });
              if (bounds.isValid()) {
                mapRef.current.fitBounds(bounds, { padding: [20, 20] });
              }
            }
          }}
          className="bg-gray-800 hover:bg-gray-700 text-white p-2 rounded-md shadow-lg transition-colors"
          title="Fit All Vehicles"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </button>
      </div>

      {/* The Map Container */}
      <div id="map" ref={mapContainerRef} className="h-full w-full z-0" />
    </div>
  );
};

export default LiveMap;