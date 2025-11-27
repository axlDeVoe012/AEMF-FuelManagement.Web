import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin,
  Clock,
  FileText,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { IoMdArrowRoundBack } from "react-icons/io";
import api from "../api/axios";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";
import { handleError, handleSuccess } from "../components/Common/SwalAlert";
import { Toaster, toast } from "react-hot-toast";

export function IncidentPage() {
  const navigate = useNavigate();
  const storedRole = "driver";

  // --- Form State ---
  const driverEmail = sessionStorage.getItem("email");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    incidentType: "",
    severity: "",
    location: "",
    estimatedTime: "",
    comment: "",
    driverEmail: driverEmail,
    managerEmail: "",
  });

  // Fetch manager email
  useEffect(() => {
    const fetchManagerAssignment = async () => {
      try {
        if (!driverEmail) return;
        const response = await api.get(
          `/ManagerAssignment/getAll-GetManagerByDriverEmail?email=${driverEmail}`,
          { withCredentials: true, validateStatus: () => true }
        );
        if (response.data.status) {
          setFormData((prev) => ({
            ...prev,
            managerEmail: response.data.email,
          }));
        }
      } catch (err) {
        console.error("Error fetching manager:", err);
      }
    };
    fetchManagerAssignment();
  }, [driverEmail]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const requiredFields = [
      "title",
      "description",
      "incidentType",
      "severity",
      "location",
    ];
    const missingFields = requiredFields.filter(
      (field) => !formData[field]?.trim()
    );

    if (missingFields.length > 0) {
      toast.error("Please fill in all required fields.");
      setSubmitting(false);
      return;
    }

    try {
      const response = await api.post(
        "https://localhost:7096/api/ReportIncident/CreateIncident",
        formData,
        { withCredentials: true, validateStatus: () => true }
      );

      if (response.data.status) {
        toast.success("Incident reported successfully!");
        handleSuccess("Incident reported!");
        setFormData({
          title: "",
          description: "",
          incidentType: "",
          severity: "",
          location: "",
          estimatedTime: "",
          comment: "",
          driverEmail: driverEmail,
          managerEmail: formData.managerEmail,
        });
        // Optional: Navigate back
        // navigate(-1);
      } else {
        const msg = response.data?.message || "Failed to report incident";
        setError(msg);
        toast.error(msg);
      }
    } catch (err) {
      console.error("Submit error:", err);
      setError("Failed to connect to server");
      toast.error("Connection failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      <Toaster position="top-center" />

      <div className="m-6 font-poppins text-slate-800">
        <div className="max-w-4xl mx-auto w-full space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors mb-2 group"
              >
                <IoMdArrowRoundBack
                  size={20}
                  className="group-hover:-translate-x-1 transition-transform"
                />
                <span className="text-sm font-medium">Back</span>
              </button>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                Log Incident
              </h1>
              <p className="text-slate-500 mt-1 text-sm md:text-base">
                Report accidents, breakdowns, theft, or other incidents
                immediately. Provide accurate details to help the management
                team respond effectively.
              </p>
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 p-6 md:p-8">
            <div className="mb-6">
              <h2 className="text-center text-xl font-semibold text-indigo-900">
                Incident Report
              </h2>
              <div className="w-16 h-1 bg-gradient-to-r from-[#4338CA] to-[#EC3D24] mx-auto mt-2 rounded-full opacity-80"></div>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-sm text-red-700 animate-in fade-in">
                <AlertCircle className="shrink-0 h-5 w-5 mt-0.5" />
                <div>
                  <p className="font-bold">Submission Error</p>
                  <p>{error}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title Input */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">
                  Incident Title <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                    <FileText size={20} />
                  </div>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g., Flat tire on Highway 1"
                    className="w-full text-base bg-gray-50 border border-gray-200 text-gray-900 rounded-2xl pl-12 pr-4 py-3.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium placeholder:text-gray-400"
                    required
                  />
                </div>
              </div>

              {/* Grid for Selects */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Type */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">
                    Type <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      name="incidentType"
                      value={formData.incidentType}
                      onChange={handleChange}
                      className="w-full text-base appearance-none bg-gray-50 border border-gray-200 text-gray-900 rounded-2xl px-4 py-3.5 pr-10 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium"
                      required
                    >
                      <option value="">Select Type</option>
                      <option value="Accident">Accident</option>
                      <option value="Breakdown">Breakdown</option>
                      <option value="Theft">Theft</option>
                      <option value="Delay">Delay</option>
                      <option value="Other">Other</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Severity */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">
                    Severity <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      name="severity"
                      value={formData.severity}
                      onChange={handleChange}
                      className="w-full text-base appearance-none bg-gray-50 border border-gray-200 text-gray-900 rounded-2xl px-4 py-3.5 pr-10 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium"
                      required
                    >
                      <option value="">Select Severity</option>
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Location */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">
                  Location <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                    <MapPin size={20} />
                  </div>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Current location or address"
                    className="w-full text-base bg-gray-50 border border-gray-200 text-gray-900 rounded-2xl pl-12 pr-4 py-3.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium placeholder:text-gray-400"
                    required
                  />
                </div>
              </div>

              {/* Time */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">
                  Time of Incident
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                    <Clock size={20} />
                  </div>
                  <input
                    type="datetime-local"
                    name="estimatedTime"
                    value={formData.estimatedTime}
                    onChange={handleChange}
                    className="w-full text-base bg-gray-50 border border-gray-200 text-gray-900 rounded-2xl pl-12 pr-4 py-3.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Describe what happened in detail..."
                  className="w-full text-base bg-gray-50 border border-gray-200 text-gray-900 rounded-2xl px-4 py-3.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none font-medium placeholder:text-gray-400"
                  required
                />
              </div>

              {/* Comments */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">
                  Additional Comments
                </label>
                <textarea
                  name="comment"
                  value={formData.comment}
                  onChange={handleChange}
                  rows="2"
                  placeholder="Any other relevant info..."
                  className="w-full text-base bg-gray-50 border border-gray-200 text-gray-900 rounded-2xl px-4 py-3.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none font-medium placeholder:text-gray-400"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className={`w-full py-2 mt-4 rounded-full font-medium text-white shadow-xl shadow-indigo-500/20 text-lg transition-all active:scale-[0.98] touch-manipulation ${
                  submitting
                    ? "bg-gray-300 cursor-not-allowed shadow-none"
                    : "bg-gradient-to-r from-[#1601fa] to-[#00039e] hover:brightness-110 hover:shadow-indigo-500/30"
                }`}
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="h-4 w-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                    Submitting...
                  </span>
                ) : (
                  "Submit Report"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}
