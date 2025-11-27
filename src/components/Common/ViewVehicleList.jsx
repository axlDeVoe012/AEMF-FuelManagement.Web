import React, { useState } from "react";

const ViewVehicleList = () => {
  // Sample vehicle data
  const [vehicles] = useState([
    {
      id: 1,
      name: "Volvo FH16",
      vin: "ABC 1234",
      type: "Truck",
      fuelType: "Diesel",
      capacity: "30,000 L",
      status: "Available",
    },
    {
      id: 2,
      name: "Isuzu NPR",
      vin: "XYZ 5678",
      type: "Van",
      fuelType: "Diesel",
      capacity: "20,000 L",
      status: "On Trip",
    },
    {
      id: 3,
      name: "Toyota Hilux",
      vin: "HIL 9988",
      type: "Pickup",
      fuelType: "Petrol",
      capacity: "2,000 L",
      status: "Under Maintenance",
    },
    {
    id: 4,
    name: "MAN TGS 26.480",
    vin: "MAN 4521",
    type: "Truck",
    fuelType: "Diesel",
    capacity: "28,000 L",
    status: "Available",
  },
  {
    id: 5,
    name: "Scania R500",
    vin: "SCN 8765",
    type: "Tanker",
    fuelType: "Diesel",
    capacity: "35,000 L",
    status: "On Trip",
  },
  {
    id: 6,
    name: "Mercedes-Benz Actros",
    vin: "MBZ 3344",
    type: "Truck",
    fuelType: "Diesel",
    capacity: "32,000 L",
    status: "Available",
  },
  {
    id: 7,
    name: "Nissan UD Quon",
    vin: "UDQ 2211",
    type: "Tanker",
    fuelType: "Diesel",
    capacity: "25,000 L",
    status: "Under Maintenance",
  },
  {
    id: 8,
    name: "Daf XF 105",
    vin: "DAF 9090",
    type: "Truck",
    fuelType: "Diesel",
    capacity: "30,000 L",
    status: "Available",
  },
  {
    id: 9,
    name: "Hino 700",
    vin: "HNO 5588",
    type: "Tanker",
    fuelType: "Diesel",
    capacity: "26,000 L",
    status: "On Trip",
  },
  {
    id: 10,
    name: "Ford Ranger",
    vin: "FRD 7777",
    type: "Pickup",
    fuelType: "Petrol",
    capacity: "2,500 L",
    status: "Available",
  },
  ]);

  //  Search state
  const [search, setSearch] = useState("");

  // Filtered vehicle list
  const filteredVehicles = vehicles.filter(
    (v) =>
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.vin.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center p-6">
      {/* Header */}
      <div className="w-full max-w-6xl bg-white rounded-xl shadow-lg p-6">
        <h1 className="text-2xl font-bold text-blue-900 mb-4 text-center">
          View Vehicle List
        </h1>

        {/* Search bar */}
        <div className="flex justify-end mb-4">
          <input
            type="text"
            placeholder="Search by name or VIN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-indigo-100 rounded-lg px-3 py-2 w-72 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-300 rounded-lg">
            <thead className="bg-[#4338CA]/100 text-white">
              <tr>
                <th className="py-3 px-4 text-left">#</th>
                <th className="py-3 px-4 text-left">Vehicle Name</th>
                <th className="py-3 px-4 text-left">VIN</th>
                <th className="py-3 px-4 text-left">Type</th>
                <th className="py-3 px-4 text-left">Fuel Type</th>
                <th className="py-3 px-4 text-left">Capacity</th>
                <th className="py-3 px-4 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredVehicles.length > 0 ? (
                filteredVehicles.map((vehicle) => (
                  <tr
                    key={vehicle.id}
                    className="border-b hover:bg-blue-50 transition"
                  >
                    <td className="py-2 px-4">{vehicle.id}</td>
                    <td className="py-2 px-4 font-medium">{vehicle.name}</td>
                    <td className="py-2 px-4">{vehicle.vin}</td>
                    <td className="py-2 px-4">{vehicle.type}</td>
                    <td className="py-2 px-4">{vehicle.fuelType}</td>
                    <td className="py-2 px-4">{vehicle.capacity}</td>
                    <td className="py-2 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          vehicle.status === "Available"
                            ? "bg-green-100 text-green-700"
                            : vehicle.status === "On Trip"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {vehicle.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="text-center py-6 text-gray-500 italic"
                  >
                    No vehicles found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ViewVehicleList;
