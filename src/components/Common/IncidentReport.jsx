import React, { useEffect, useState } from "react";
import {  FileText, MapPin, User, AlertTriangle } from "lucide-react";
import api from "../../api/axios";
import { DynamicTwoPaneSidebar } from "./Sidebar/DynamicTwoPaneSidebar";

function IncidentReport() {
  const [loading, setLoading] = useState(true);
  const [incidents, setIncidents] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
const storedRole = sessionStorage.getItem("role");
  // Fetch incidents from backend
  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const response = await api.get("/ReportIncident/GetAllIncidents");
        setIncidents(response.data || []);
        setFilteredData(response.data || []);
      } catch (error) {
        console.error("Error fetching incidents:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchIncidents();
  }, []);


  if (loading) {
    return (
      <div className="p-6 text-center text-gray-500">
        Loading incident reports...
      </div>
    );
  }

  if (!filteredData.length) {
    return (
      <div className="p-6 text-center text-gray-500">
        No incident reports found.
      </div>
    );
  }

  return (
    <DynamicTwoPaneSidebar initialRole={storedRole}>
    <div className="max-w-5xl mx-auto p-6">
      {/* HEADER */}
      <div className="bg-white p-6 rounded-2xl shadow mb-6">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-red-500 bg-clip-text text-transparent">
          Incident Reports
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          View and track all reported incidents across the fleet.
        </p>
      </div>
      
      <p className="text-sm text-gray-500 mb-4">
        {filteredData.length} record(s) found
      </p>

      <div className="space-y-5">
        {filteredData.map((incident, i) => (
          <div
            key={i}
            className="bg-white p-6 shadow rounded-2xl border border-gray-200"
          >
            
            <div className="flex justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
                <FileText className="text-indigo-600" />
                {incident.title}
              </h2>
              <p className="text-sm text-gray-500">
                {incident.estimatedTime
                  ? new Date(incident.estimatedTime).toLocaleString()
                  : "No time given"}
              </p>
            </div>

            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="flex gap-3 p-3 bg-gray-50 rounded-xl">
                <AlertTriangle className="text-red-500" />
                <div>
                  <p className="text-gray-500">Type</p>
                  <p className="font-medium">{incident.incidentType}</p>
                </div>
              </div>

              <div className="flex gap-3 p-3 bg-gray-50 rounded-xl">
                <User className="text-indigo-600" />
                <div>
                  <p className="text-gray-500">Manager</p>
                  <p className="font-medium">{incident.managerEmail}</p>
                </div>
              </div>

              <div className="flex gap-3 p-3 bg-gray-50 rounded-xl">
                <MapPin className="text-gray-600" />
                <div>
                  <p className="text-gray-500">Location</p>
                  <p className="font-medium">{incident.location}</p>
                </div>
              </div>
            </div>

            
            <div className="mt-4">
              <p className="text-sm font-semibold text-gray-700 mb-1">Description</p>
              <p className="p-3 bg-gray-50 rounded-xl border">{incident.description}</p>
            </div>

            
            {incident.comment && (
              <div className="mt-3">
                <p className="text-sm font-semibold text-gray-700 mb-1">Comments</p>
                <p className="p-3 bg-gray-50 rounded-xl border">{incident.comment}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
    </DynamicTwoPaneSidebar>
  );
}

export default IncidentReport;
