import React from "react";

function getSeverityClass(severity) {
  switch (severity) {
    case "high":
      return "bg-red-600 text-white";
    case "medium":
      return "bg-yellow-400 text-black";
    case "low":
    default:
      return "bg-green-500 text-white";
  }
}

function TheftAlerts({ alert, dashboardUrl }) {
  // Fallback if alert is missing
  if (!alert) {
    return (
      <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 max-w-xl mx-auto mt-6">
        <p className="font-semibold">No theft alert data available.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 text-gray-900 p-6">
      <div className="max-w-xl mx-auto border rounded-md overflow-hidden shadow-lg bg-white">
        {/* Header */}
        <div className="bg-[#4338CA] text-white p-4">
          <h1 className="text-xl font-bold">🚨 Theft Alert Notification</h1>
          <p className="text-sm">Fuel Monitoring System</p>
        </div>

        {/* Body */}
        <div className="p-6 text-sm leading-6">
          <p className="mb-4">
            A <strong>theft alert</strong> has been triggered in your system:
          </p>

          <table className="w-full text-sm mb-4">
            <tbody>
              <tr>
                <td className="py-1 font-semibold">Type:</td>
                <td className="py-1">{alert.type}</td>
              </tr>
              <tr>
                <td className="py-1 font-semibold">Severity:</td>
                <td className={`py-1 font-bold ${getSeverityClass(alert.severity)}`}>
                  {alert.severity?.toUpperCase()}
                </td>
              </tr>
              <tr>
                <td className="py-1 font-semibold">Time:</td>
                <td className="py-1">{alert.timestamp}</td>
              </tr>
              <tr>
                <td className="py-1 font-semibold">Source:</td>
                <td className="py-1">{alert.source}</td>
              </tr>
              <tr>
                <td className="py-1 font-semibold">Message:</td>
                <td className="py-1">{alert.message}</td>
              </tr>
            </tbody>
          </table>

          {/* Metadata (optional) */}
          {alert.metadata && (
            <div className="bg-gray-100 border-l-4 border-[#4338CA] p-3 font-mono text-xs text-gray-700 rounded">
              <pre>{JSON.stringify(alert.metadata, null, 2)}</pre>
            </div>
          )}

          {/* Button 
          <div className="text-center mt-6">
            <a
              href={dashboardUrl || "#"}
              className="bg-[#4338CA] hover:bg-indigo-700 text-white text-sm font-semibold py-2 px-4 rounded inline-block"
            >
              View Alert in Dashboard
            </a>
          </div>*/}
        </div>

        {/* Footer 
        <div className="bg-gray-100 text-xs text-center text-gray-500 p-3">
          This is an automated message from your Fuel Monitoring System.
        </div>*/}
      </div>
    </div>
  );
}

export default TheftAlerts;
