import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { toast } from "react-hot-toast";
import { handleError, handleSuccess } from "./SwalAlert";

export default function EditProfileForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    address: "",
    city: "",
    country: "",
    authorizedVehicleType: "",
    licenseType: "",
    licenseExpDate: "",
    yearsOfExperience: 0,
    hasProfessionalDrivingPermit: false,
    prdpExpiryDate: "",
    medicalFitnessPassed: false,
    medicalFitnessExpiryDate: "",
    eyeTestPassed: false,
    eyeTestDate: "",
    drugAndAlcoholTestCurrent: false,
    drugTestExpiryDate: "",
    safetyTrainingCompleted: false,
    safetyTrainingDate: "",
    ppeTrainingCompleted: false,
    ppeTrainingDate: "",
    hasCertificateOfCompetence: false,
    competenceCertificateExpiry: "",
    hasMachineCertifications: false,
    yearAquired: 0,
    complianceTags: "",
    backgroundCheckClear: false,
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    setLoading(true);
    setError("");
    try {
      const userResponse = await api.get(
        `https://localhost:7096/api/Users/get-UserById?id=${id}`,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );
      if (userResponse.data.status) {
        const profileId = userResponse.data.user.profileId;
        const response = await api.get(
          `https://localhost:7096/api/Users/get-ProfileById?profileId=${profileId}`,
          {
            withCredentials: true,
            validateStatus: () => true,
          }
        );
        if (response.data.status) {
          const profile = response.data.profile;
          handleSuccess(response.data.message);
          setFormData({
            address: profile.address || "",
            city: profile.city || "",
            country: profile.country || "",
            authorizedVehicleType: profile.authorizedVehicleType || "",
            licenseType: profile.licenseType || "",
            licenseExpDate: profile.licenseExpDate
              ? profile.licenseExpDate.split("T")[0]
              : "",
            yearsOfExperience: profile.yearsOfExperience || 0,
            hasProfessionalDrivingPermit:
              profile.hasProfessionalDrivingPermit || false,
            prdpExpiryDate: profile.prdpExpiryDate
              ? profile.prdpExpiryDate.split("T")[0]
              : "",
            medicalFitnessPassed: profile.medicalFitnessPassed || false,
            medicalFitnessExpiryDate: profile.medicalFitnessExpiryDate
              ? profile.medicalFitnessExpiryDate.split("T")[0]
              : "",
            eyeTestPassed: profile.eyeTestPassed || false,
            eyeTestDate: profile.eyeTestDate
              ? profile.eyeTestDate.split("T")[0]
              : "",
            drugAndAlcoholTestCurrent:
              profile.drugAndAlcoholTestCurrent || false,
            drugTestExpiryDate: profile.drugTestExpiryDate
              ? profile.drugTestExpiryDate.split("T")[0]
              : "",
            safetyTrainingCompleted: profile.safetyTrainingCompleted || false,
            safetyTrainingDate: profile.safetyTrainingDate
              ? profile.safetyTrainingDate.split("T")[0]
              : "",
            ppeTrainingCompleted: profile.ppeTrainingCompleted || false,
            ppeTrainingDate: profile.ppeTrainingDate
              ? profile.ppeTrainingDate.split("T")[0]
              : "",
            hasCertificateOfCompetence:
              profile.hasCertificateOfCompetence || false,
            competenceCertificateExpiry: profile.competenceCertificateExpiry
              ? profile.competenceCertificateExpiry.split("T")[0]
              : "",
            hasMachineCertifications: profile.hasMachineCertifications || false,
            yearAquired: profile.yearAquired || 0,
            complianceTags: profile.complianceTags || "",
            backgroundCheckClear: profile.backgroundCheckClear || false,
          });
        } else {
          setError(response.data.message || "Failed to fetch profile");
          handleError(response.data.message);
        }
      } else {
        setError(userResponse.data.message || "Failed to fetch user");
        handleError(userResponse.data.message);
      }
    } catch (err) {
      setError("Failed to connect to server");
      handleError("Failed to connect to server");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : type === "number"
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const userResponse = await api.get(
        `https://localhost:7096/api/Users/get-UserById?id=${id}`,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );
      if (userResponse.data.status) {
        const profileId = userResponse.data.user.profileId;
        const response = await api.post(
          `https://localhost:7096/api/Users/update-Profile?profileId=${profileId}`,
          formData,
          {
            withCredentials: true,
            validateStatus: () => true,
          }
        );

        if (response.data.status) {
          setSuccess("Profile updated successfully");
          handleSuccess(response.data.message);
          navigate(`/profile/${id}`);
        } else {
          setError("Failed to update profile");
          handleError("Failed to update profile");
        }
      } else {
        setError("Failed to get profile ID");
        handleError("Failed to get profile ID");
      }
    } catch (error) {
      setError("Failed to connect to server");
      handleError("Failed to connect to server");
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="rounded-2xl bg-gray-50 backdrop-blur-xl shadow-lg shadow-indigo-950 p-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-6 font-poppins">
          Edit Profile
        </h2>
        {error && (
          <div
            className="mb-4 text-sm text-white p-2 rounded-lg"
            style={{ backgroundColor: "#EC3D24" }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            className="mb-4 text-sm text-white p-2 rounded-lg"
            style={{ backgroundColor: "#4338CA" }}
          >
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 font-poppins">
          {/* Contact Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold font-poppins mb-4">
              Contact Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Country
                </label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
            </div>
          </div>

          {/* Licensing */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold font-poppins mb-4">
              Licensing
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Authorized Vehicle Type
                </label>
                <input
                  type="text"
                  name="authorizedVehicleType"
                  value={formData.authorizedVehicleType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  License Type
                </label>
                <input
                  type="text"
                  name="licenseType"
                  value={formData.licenseType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  License Expiry Date
                </label>
                <input
                  type="date"
                  name="licenseExpDate"
                  value={formData.licenseExpDate}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Years of Experience
                </label>
                <input
                  type="number"
                  name="yearsOfExperience"
                  value={formData.yearsOfExperience}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Professional Driving Permit
                </label>
                <input
                  type="checkbox"
                  name="hasProfessionalDrivingPermit"
                  checked={formData.hasProfessionalDrivingPermit}
                  onChange={handleChange}
                  className="mr-2"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  PRDP Expiry Date
                </label>
                <input
                  type="date"
                  name="prdpExpiryDate"
                  value={formData.prdpExpiryDate}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Certificate of Competence
                </label>
                <input
                  type="checkbox"
                  name="hasCertificateOfCompetence"
                  checked={formData.hasCertificateOfCompetence}
                  onChange={handleChange}
                  className="mr-2"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Competence Certificate Expiry
                </label>
                <input
                  type="date"
                  name="competenceCertificateExpiry"
                  value={formData.competenceCertificateExpiry}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Machine Certifications
                </label>
                <input
                  type="checkbox"
                  name="hasMachineCertifications"
                  checked={formData.hasMachineCertifications}
                  onChange={handleChange}
                  className="mr-2"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Year Acquired
                </label>
                <input
                  type="date"
                  name="yearAquired"
                  value={formData.yearAquired}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
            </div>
          </div>

          {/* Medical */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold font-poppins mb-4">Medical</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Medical Fitness Passed
                </label>
                <input
                  type="checkbox"
                  name="medicalFitnessPassed"
                  checked={formData.medicalFitnessPassed}
                  onChange={handleChange}
                  className="mr-2"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Medical Fitness Expiry Date
                </label>
                <input
                  type="date"
                  name="medicalFitnessExpiryDate"
                  value={formData.medicalFitnessExpiryDate}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Eye Test Passed
                </label>
                <input
                  type="checkbox"
                  name="eyeTestPassed"
                  checked={formData.eyeTestPassed}
                  onChange={handleChange}
                  className="mr-2"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Eye Test Date
                </label>
                <input
                  type="date"
                  name="eyeTestDate"
                  value={formData.eyeTestDate}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Drug & Alcohol Test Current
                </label>
                <input
                  type="checkbox"
                  name="drugAndAlcoholTestCurrent"
                  checked={formData.drugAndAlcoholTestCurrent}
                  onChange={handleChange}
                  className="mr-2"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Drug Test Expiry Date
                </label>
                <input
                  type="date"
                  name="drugTestExpiryDate"
                  value={formData.drugTestExpiryDate}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
            </div>
          </div>

          {/* Training */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold font-poppins mb-4">
              Training
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Safety Training Completed
                </label>
                <input
                  type="checkbox"
                  name="safetyTrainingCompleted"
                  checked={formData.safetyTrainingCompleted}
                  onChange={handleChange}
                  className="mr-2"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Safety Training Date
                </label>
                <input
                  type="date"
                  name="safetyTrainingDate"
                  value={formData.safetyTrainingDate}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  PPE Training Completed
                </label>
                <input
                  type="checkbox"
                  name="ppeTrainingCompleted"
                  checked={formData.ppeTrainingCompleted}
                  onChange={handleChange}
                  className="mr-2"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  PPE Training Date
                </label>
                <input
                  type="date"
                  name="ppeTrainingDate"
                  value={formData.ppeTrainingDate}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
            </div>
          </div>

          {/* Other */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold font-poppins mb-4">Other</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Compliance Tags
                </label>
                <input
                  type="text"
                  name="complianceTags"
                  value={formData.complianceTags}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Background Check Clear
                </label>
                <input
                  type="checkbox"
                  name="backgroundCheckClear"
                  checked={formData.backgroundCheckClear}
                  onChange={handleChange}
                  className="mr-2"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-[#4338CA] to-[#EC3D24] text-white font-semibold py-2 rounded-lg hover:shadow-lg transition duration-300"
          >
            Update Profile
          </button>
        </form>
      </div>
    </div>
  );
}
