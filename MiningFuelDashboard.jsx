import React from "react";
import LiveMap from "../components/Dashboard/LiveMap";

const MiningFuelDashboard = () => {
  return (
    // Main content container with responsive padding
    <main className="flex-1 p-4 md:p-6">
      <div className="flex flex-col gap-6">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          {/* Responsive header text */}
          <h1 className="text-2xl font-semibold md:text-3xl">
            Live Vehicle Monitoring
          </h1>
          {/* Add any header buttons or controls here */}
        </div>

        {/* Map Section with responsive height */}
        <div className="h-[400px] rounded-lg border bg-card text-card-foreground shadow-sm md:h-[500px] lg:h-[600px]">
          <LiveMap />
        </div>

        {/* You can add other dashboard widgets below */}
      </div>
    </main>
  );
};

export default MiningFuelDashboard;
