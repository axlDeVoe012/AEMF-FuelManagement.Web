import React from "react";
import { Trash2 } from "lucide-react";

/**
* Props:
* - assignedDrivers: Array of driver objects { id, name, surname, email }
* - loading: boolean
* - onDeassign: function(employeeId) => void
* - className: optional wrapper classes
*/
const AssignedDriversPanel = ({ assignedDrivers = [], loading = false, onDeassign, className = "" }) => {
return (
<div className={`p-6 bg-white rounded-xl shadow-md border ${className}`}>
<div className="flex items-center justify-between mb-4">
<h2 className="text-xl font-semibold text-gray-800">Assigned Drivers</h2>
<span className="text-sm text-gray-500">{loading ? "Loading…" : `${assignedDrivers.length} total`}</span>
</div>

{loading ? (
<div className="flex items-center justify-center py-8">
<div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-600 border-t-transparent"></div>
</div>
) : assignedDrivers.length === 0 ? (
<div className="text-center py-8">
<svg className="mx-auto h-10 w-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 7v4a4 4 0 004 4h10" />
<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 7a4 4 0 114 4H7V7z" />
</svg>
<p className="mt-3 text-sm text-gray-500">No drivers currently assigned to this manager</p>
<p className="mt-1 text-xs text-gray-400">Assign drivers from the Unassigned list to see them here.</p>
</div>
) : (
<ul className="space-y-4 max-h-72 overflow-y-auto">
{assignedDrivers.map((driver) => (
<li key={driver.assignmentID} className="flex items-center justify-between gap-4 p-3 rounded-md hover:bg-gray-50">
<div className="flex items-center gap-3">
<div className="h-12 w-12 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
<span className="text-sm font-medium text-gray-600">
{driver.employeeName ? driver.employeeName.split(' ').map(n => n.charAt(0)).join('').toUpperCase() : 'U'}
</span>
</div>

<div className="min-w-0">
<p className="text-sm font-medium text-gray-800">{driver.employeeName || 'Unknown Driver'}</p>
<p className="text-sm font-small text-gray-600">{driver.email}</p>
</div>
</div>

<div className="flex items-center gap-2">
<span className="text-xs px-2 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">Assigned</span>

<button
onClick={() => onDeassign && onDeassign(driver.employeeID)}
aria-label={`Unassign ${driver.employeeName}`}
className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-700 rounded hover:bg-red-100 border border-red-100"
>
<Trash2 className="w-4 h-4" />
<span className="text-xs">Unassign</span>
</button>
</div>
</li>
))}
</ul>
)}
</div>
);
};

export default AssignedDriversPanel;
