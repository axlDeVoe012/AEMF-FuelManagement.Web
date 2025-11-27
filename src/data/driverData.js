//Imports
import {
  FaUserCircle,
  FaTruck,
  FaIdCard,
  FaCarAlt,
  FaCalendarAlt,
  FaCertificate,
  FaHeartbeat,
  FaRoad,
  FaShieldAlt,
  FaCalendarDay,
  FaRegClock,
  FaRegDotCircle,
  FaRegCheckCircle,
  FaTruckMoving,
  FaCalendarMinus,
} from "react-icons/fa";
import api from "../api/axios";
import { useEffect, useState, useMemo } from "react";
import { useAuth } from "../context/authContext";

export function useDriverData() {
  const [driver, setDriver] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Always pull values from sessionStorage
  const [user, setUser] = useState({
    email: sessionStorage.getItem("email") || "",
    name: sessionStorage.getItem("name") || "Default",
    surname: sessionStorage.getItem("surname") || "Driver",
    id: sessionStorage.getItem("id") || null,
  });

  useEffect(() => {
    const fetchAssignments = async () => {
      if (!user.email) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await api.get(
          `/VehicleAssignment/my-active-assignment`,
          { withCredentials: true, validateStatus: () => true }
        );

        if (response.status === 200 && response.data) {
          setAssignments([response.data]);
        } else if (response.status === 404 || !response.data) {
          setAssignments([]);
        } else {
          console.error(
            "Failed to fetch active assignment:",
            response.data.message
          );
          setAssignments([]);
        }
      } catch (error) {
        console.error("Error fetching assignments:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, [user.email]);

  const abtUser = useMemo(
    () => [
      { label: "Name", value: `${user.name} ${user.surname}` },
      {
        label: "First Login Today",
        value: sessionStorage.getItem("firstLoginTime") || "07:15",
        value: localStorage.getItem("firstLoginTime")
          ? new Date(
              parseInt(localStorage.getItem("firstLoginTime"))
            ).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })
          : "Not Logged In",
      },
      { label: "Current Status", value: "On Duty" },
    ],
    [user.name, user.surname]
  );

  return { driver, abtUser, assignments, loading, user };
}

export const vehicleAssignment = [
  { label: "Vehicle Identity", value: "Front-End Loader #2" },
  { label: "Assignment Period", value: "Oct 1, 2024 - Dec 31, 2024" },
  { label: "Fuel Capacity", value: "457 Liters" },
  { label: "Current Fuel Level", value: "320 Liters" },
  { label: "Last Inspection Date", value: "Oct 12, 2024" },
];

export const refillHistory = [
  {
    title: "Main Tank #1",
    vehicle: "Front-End Loader #2",
    main: "400L",
    timestamp: "Oct 15, 2024 - 09:00 AM",
  },
  {
    title: "Main Tank #2",
    vehicle: "Front-End Loader #1",
    main: "350L",
    timestamp: "Oct 30, 2024 - 08:40 AM",
  },
  {
    title: "Main Tank #1",
    vehicle: "Front-End Loader #2",
    main: "315L",
    timestamp: "Nov 01, 2024 - 08:00 AM",
  },
];

export const incidentHistory = [
  {
    title: "Hydraulic Hose Failure",
    vehicle: "Excavator #12",
    main: "Resolved",
    timestamp: "Sep 02, 2025 - 10:15 AM",
  },
  {
    title: "Engine Overheating",
    vehicle: "Haul Truck #5 (ID: HT-005)",
    main: "Under Review",
    timestamp: "Sep 07, 2025 - 03:40 PM",
  },
  {
    title: "Brake System Fault",
    vehicle: "Dozer #3 (ID: DZ-003)",
    main: "Unresolved",
    timestamp: "Sep 11, 2025 - 08:25 AM",
  },
];
//

//Driver Profile Data
export const complianceItems = [
  { icon: FaIdCard, title: "License Number", value: "EC12345678" },
  { icon: FaCarAlt, title: "License Code", value: "EC" },
  { icon: FaCalendarAlt, title: "License Expiry Date", value: "2026-08-15" },
  { icon: FaCertificate, title: "Training", value: "Completed" },
  { icon: FaHeartbeat, title: "Medical Fitness", value: "Fit to Drive" },
  { icon: FaRoad, title: "Driving Experience", value: "7 years" },
  { icon: FaShieldAlt, title: "Incident-Free Record", value: "Yes" },
];

export const incidentForm = [
  {
    title: "Incident Details",
    fields: [
      {
        id: "title",
        label: "Incident Title*",
        input: "text",
        placeholder: "Brief summary of the incident",
        disabled: false,
      },
      {
        id: "description",
        label: "Description*",
        input: "textarea",
        placeholder: "Describe what happened...",
        disabled: false,
      },
      {
        id: "incidentType",
        label: "Incident Type*",
        input: "select",
        options: [
          { value: "", text: "Select incident type" },
          { value: "Accident", text: "Accident" },
          { value: "ElectricalIssue", text: "Electrical Issue" },
          { value: "FuelIssue", text: "Fuel Issue" },
          { value: "MechanicalFailure", text: "Mechanical Failure" },
          { value: "PersonalInjury", text: "Personal Injury" },
          { value: "Other", text: "Other" },
        ],
        disabled: false,
      },
      {
        id: "severity",
        label: "Severity Level*",
        input: "select",
        options: [
          { value: "", text: "Select severity" },
          { value: "Minor", text: "Low" },
          { value: "Moderate", text: "Medium" },
          { value: "Major", text: "High" },
          { value: "Critical", text: "Critical" },
        ],
        disabled: false,
      },
    ],
  },
  {
    title: "Incident Timing & Location",
    fields: [
      {
        id: "estimatedTime",
        label: "Estimated Time*",
        input: "datetime-local",
        placeholder: "",
        disabled: false,
      },

      {
        id: "location",
        label: "Location*",
        input: "text",
        placeholder: "Where did it happen?",
        disabled: false,
      },
    ],
  },
  {
    title: "Additional Notes",
    fields: [
      {
        id: "comment",
        label: "Comments",
        input: "textarea",
        placeholder: "Anything else to add?",
        disabled: false,
      },
    ],
  },
];
