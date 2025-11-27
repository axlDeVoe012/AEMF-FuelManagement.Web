import React, { useState } from "react";

const AssignTripForm = () => {
  const [success, setSuccess] = useState(false);
  const [assignedTrips, setAssignedTrips] = useState([]);

  const vehicles = ["TRK-234", "GTH-786", "DFR-345"];

  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = {
      userID: e.target.driverName.value,
      vehicleID: e.target.vehicleID.value,
      startDate: e.target.startDate.value,
      endDate: e.target.endDate.value,
      pickupLocation: e.target.pickupLocation.value,
      destination: e.target.destination.value,
    };

    setAssignedTrips([...assignedTrips, formData]);
    setSuccess(true);

    // Hide message after a second
    setTimeout(() => setSuccess(false), 1000);

    e.target.reset();
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="rounded-2xl bg-gray-50 backdrop-blur-xl shadow-lg shadow-indigo-950 p-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-6 font-poppins">
          Assign trip to driver
        </h1>

        {/* ✅ Success message */}
        <div className="flex justify-center pt-4">
          {success && (
            <p className="mb-6 p-2 rounded-lg text-white bg-gray-600 text-center font-semibold shadow-md w-70">
              ✅ Trip assigned successfully!
            </p>
          )}
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Driver name */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              UserID
            </label>
            <input
              type="text"
              name="driverid" // ✅ added name
              placeholder="Enter driver's ID"
              required
              className="mt-1 w-full border border-[#4338CA] rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          {/* Gender */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              VehicleID
            </label>
            <select
              name="vehicleid" // ✅ added name
              className="mt-1 w-full border border-[#4338CA] rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              required
            >
              <option value="">Select VehicleID</option>
              {vehicles.map((vehicle, index) => (
                <option key={index} value={vehicle}>
                  {vehicle}
                </option>
              ))}
            </select>
          </div>

          {/* Pickup */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Pickup Location
            </label>
            <input
              type="text"
              name="pickup" // ✅ added name
              placeholder="Enter pickup location"
              required
              className="mt-1 w-full border border-[#4338CA] rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          {/* Destination */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Destination
            </label>
            <input
              type="text"
              name="destination" // ✅ added name
              placeholder="Enter destination"
              required
              className="mt-1 w-full border border-[#4338CA] rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          {/* Trip date */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Start date
            </label>
            <input
              type="date"
              name="startDate" // ✅ added name
              required
              className="mt-1 w-full border border-[#4338CA] rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              End date
            </label>
            <input
              type="date"
              name="endDate" // ✅ added name
              required
              className="mt-1 w-full border border-[#4338CA] rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          {/* Submit button */}
          <div className="flex justify-center pt-4">
            <button
              type="submit"
              className="w-2/5 bg-[#4338CA] text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Assign trip
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignTripForm;
