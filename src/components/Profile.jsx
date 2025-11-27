// Profile.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Mail,
  Phone,
  MapPin,
  Shield,
  Car,
  Heart,
  Eye,
  FlaskConical,
  GraduationCap,
  Award,
  Cog,
  CheckCircle,
  HardHat,
  User,
  FileText,
  Calendar,
  Clock,
  Users,
  Activity,
  AlertTriangle,
  Check,
  X as XIcon,
  Edit,
  ArrowLeft,
} from "lucide-react";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";
import api from "../api/axios";

import { Badge } from "../components/ui/badge";

const Profile = () => {
  const { id } = useParams(); // profileId from route
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleVariant = (role) => {
    const lower = role?.toLowerCase();
    if (lower === "admin") return "admin";
    if (lower === "manager") return "manager";
    if (lower === "driver") return "driver";
    return "default";
  };

  // --- FIX PART 2: Add Resize Listener ---
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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
        setUser(userResponse.data.user);
        const profileId = userResponse.data.user.profileId;

        const response = await api.get(
          `https://localhost:7096/api/Users/get-ProfileById?profileId=${profileId}`,
          {
            withCredentials: true,
            validateStatus: () => true,
          }
        );
        if (response.data.status) {
          setProfile(response.data.profile);
        } else {
          setError(response.data.message || "Failed to fetch profile");
        }
      } else {
        setError(userResponse.data.message || "Failed to fetch user");
      }
    } catch (err) {
      setError("Failed to fetch profile");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  // Helper Components
  const InfoItem = ({ icon: Icon, label, value, isBoolean = false }) => (
    <div className="flex items-center gap-3 py-2">
      {Icon && <Icon className="text-blue-600" size={20} />}
      <span className="text-slate-600 font-medium">{label}:</span>
      {isBoolean ? (
        <Badge variant={value === "Yes" ? "success" : "destructive"}>
          {value}
        </Badge>
      ) : (
        <span className="text-slate-800">{value || "N/A"}</span>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <DynamicTwoPaneSidebar initialRole={sessionStorage.getItem("role")}>
      <div className="m-6 max-w-screen-xl mx-auto">
        <div className="flex justify-start items-center mb-6">
          <button
            onClick={() => navigate(`/admin/users`)}
            className="flex items-center gap-2 p-3 bg-gradient-to-br from-[#291be9] to-[#020483] text-white  rounded-full hover:shadow-lg transition-all font-poppins"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>
        <div className="bg-white shadow-xl rounded-2xl overflow-hidden relative">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-[#4338CA] to-[#020483] px-8 py-12">
            <div className="flex flex-col items-center">
              {/* Avatar with Initials */}
              <div className="h-28 w-28 rounded-full bg-gradient-to-br from-[#291be9] to-[#020483] flex items-center justify-center text-white text-3xl font-bold shadow-lg ring-4 ring-[#EC3D24] font-poppins">
                {getInitials(`${user?.name} ${user?.surname}`)}
              </div>
              <h1 className="text-lg font-poppins text-white mt-4">
                {user.name} {user.surname}
              </h1>
              <Badge
                variant={getRoleVariant(profile.role)}
                className="text-lg mt-1"
              >
                {profile.role}
              </Badge>
            </div>
          </div>

          {/* Content Section */}
          <div className="p-8 font-poppins">
            {/* Personal Information */}
            <div className="bg-slate-50 rounded-xl p-6 mb-6 shadow-lg">
              <h2 className="text-xl font-bold text-slate-800 mb-4">
                Personal Information
              </h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-slate-700">
                  <User className="text-blue-600" size={20} />
                  <span className="text-base">Name: {user?.name}</span>
                </div>

                <div className="flex items-center gap-3 text-slate-700">
                  <User className="text-blue-600" size={20} />
                  <span className="text-base">Surname: {user?.surname}</span>
                </div>

                <div className="flex items-center gap-3 text-slate-700">
                  <Users className="text-blue-600" size={20} />
                  <span className="text-base">
                    Role:{" "}
                    {user?.role === 0
                      ? "Admin"
                      : user?.role === 1
                      ? "Driver"
                      : user?.role === 2
                      ? "Manager"
                      : "Unknown"}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-slate-700">
                  <Activity className="text-blue-600" size={20} />
                  <span className="text-base">Gender: {user?.sex}</span>
                </div>

                <div className="flex items-center gap-3 text-slate-700">
                  <FileText className="text-blue-600" size={20} />
                  <span className="text-base">
                    ID Number: {user?.iD_Number}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-slate-700">
                  <CheckCircle className="text-blue-600" size={20} />
                  <span className="text-base">
                    Active: {user?.isActived ? "Yes" : "No"}
                  </span>
                </div>
              </div>
            </div>

            <hr className="border-slate-200 mb-6" />

            {/* Contact Information */}
            <div className="bg-slate-50 rounded-xl p-6 mb-6 shadow-lg">
              <h2 className="text-xl font-bold text-slate-800 mb-4">
                Contact Information
              </h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-slate-700">
                  <Mail className="text-blue-600" size={20} />
                  <span className="text-base">{user.email}</span>
                </div>

                <div className="flex items-center gap-3 text-slate-700">
                  <Phone className="text-blue-600" size={20} />
                  <span className="text-base">{user.phoneNumber}</span>
                </div>

                <div className="flex items-center gap-3 text-slate-700">
                  <MapPin className="text-blue-600" size={20} />
                  <span className="text-base">{profile.address}</span>
                </div>

                <div className="flex items-center gap-3 text-slate-700">
                  <MapPin className="text-blue-600" size={20} />
                  <span className="text-base">
                    {profile.city}, {profile.country}
                  </span>
                </div>
              </div>
            </div>

            {/* Licensing */}
            <div className="bg-slate-50 rounded-xl p-6 mb-6 shadow-lg">
              <h2 className="text-xl font-bold text-slate-800 mb-4">
                Licensing
              </h2>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 space-y-4">
                  <InfoItem
                    icon={Car}
                    label="Authorized Vehicle Type"
                    value={profile.authorizedVehicleType}
                  />
                  <InfoItem
                    icon={FileText}
                    label="License Type"
                    value={profile.licenseType}
                  />
                  <InfoItem
                    icon={Calendar}
                    label="License Exp Date"
                    value={
                      profile.licenseExpDate
                        ? profile.licenseExpDate.split("T")[0]
                        : "N/A"
                    }
                  />
                  <InfoItem
                    icon={Clock}
                    label="Years of Experience"
                    value={String(profile.yearsOfExperience || 0)}
                  />
                  <InfoItem
                    icon={CheckCircle}
                    label="Professional Driving Permit"
                    value={profile.hasProfessionalDrivingPermit ? "Yes" : "No"}
                    isBoolean
                  />
                </div>
                <div className="hidden md:block w-px bg-[#020483]"></div>
                <div className="flex-1 space-y-4">
                  <InfoItem
                    icon={Calendar}
                    label="PRDP Expiry Date"
                    value={
                      profile.prdpExpiryDate
                        ? profile.prdpExpiryDate.split("T")[0]
                        : "N/A"
                    }
                  />
                  <InfoItem
                    icon={Award}
                    label="Certificate of Competence"
                    value={profile.hasCertificateOfCompetence ? "Yes" : "No"}
                    isBoolean
                  />
                  <InfoItem
                    icon={Calendar}
                    label="Competence Certificate Expiry"
                    value={
                      profile.competenceCertificateExpiry
                        ? profile.competenceCertificateExpiry.split("T")[0]
                        : "N/A"
                    }
                  />
                  <InfoItem
                    icon={Cog}
                    label="Machine Certifications"
                    value={profile.hasMachineCertifications ? "Yes" : "No"}
                    isBoolean
                  />
                  <InfoItem
                    icon={Calendar}
                    label="Year Acquired"
                    value={
                      profile.yearAquired
                        ? profile.yearAquired.split("T")[0]
                        : "N/A"
                    }
                  />
                </div>
              </div>
            </div>

            {/* Medical */}
            <div className="bg-slate-50 rounded-xl p-6 mb-6 shadow-lg">
              <h2 className="text-xl font-bold text-slate-800 mb-4">Medical</h2>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 space-y-4">
                  <InfoItem
                    icon={Heart}
                    label="Medical Fitness Passed"
                    value={profile.medicalFitnessPassed ? "Yes" : "No"}
                    isBoolean
                  />
                  <InfoItem
                    icon={Calendar}
                    label="Medical Fitness Expiry"
                    value={
                      profile.medicalFitnessExpiryDate
                        ? profile.medicalFitnessExpiryDate.split("T")[0]
                        : "N/A"
                    }
                  />
                  <InfoItem
                    icon={Eye}
                    label="Eye Test Passed"
                    value={profile.eyeTestPassed ? "Yes" : "No"}
                    isBoolean
                  />
                </div>
                <div className="hidden md:block w-px bg-[#020483]"></div>
                <div className="flex-1 space-y-4">
                  <InfoItem
                    icon={Calendar}
                    label="Eye Test Date"
                    value={
                      profile.eyeTestDate
                        ? profile.eyeTestDate.split("T")[0]
                        : "N/A"
                    }
                  />
                  <InfoItem
                    icon={FlaskConical}
                    label="Drug & Alcohol Test Current"
                    value={profile.drugAndAlcoholTestCurrent ? "Yes" : "No"}
                    isBoolean
                  />
                  <InfoItem
                    icon={Calendar}
                    label="Drug Test Expiry"
                    value={
                      profile.drugTestExpiryDate
                        ? profile.drugTestExpiryDate.split("T")[0]
                        : "N/A"
                    }
                  />
                </div>
              </div>
            </div>

            {/* Training */}
            <div className="bg-slate-50 rounded-xl p-6 mb-6 shadow-lg">
              <h2 className="text-xl font-bold text-slate-800 mb-4">
                Training
              </h2>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 space-y-4">
                  <InfoItem
                    icon={HardHat}
                    label="Safety Training Completed"
                    value={profile.safetyTrainingCompleted ? "Yes" : "No"}
                    isBoolean
                  />
                  <InfoItem
                    icon={Calendar}
                    label="Safety Training Date"
                    value={
                      profile.safetyTrainingDate
                        ? profile.safetyTrainingDate.split("T")[0]
                        : "N/A"
                    }
                  />
                </div>
                <div className="hidden md:block w-px bg-[#020483]"></div>
                <div className="flex-1 space-y-4">
                  <InfoItem
                    icon={HardHat}
                    label="PPE Training Completed"
                    value={profile.ppeTrainingCompleted ? "Yes" : "No"}
                    isBoolean
                  />
                  <InfoItem
                    icon={Calendar}
                    label="PPE Training Date"
                    value={
                      profile.ppeTrainingDate
                        ? profile.ppeTrainingDate.split("T")[0]
                        : "N/A"
                    }
                  />
                </div>
              </div>
            </div>

            {/* Other */}
            <div className="bg-slate-50 rounded-xl p-6 mb-6 shadow-lg">
              <h2 className="text-xl font-bold text-slate-800 mb-4">Other</h2>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <InfoItem
                    icon={FileText}
                    label="Compliance Tags"
                    value={profile.complianceTags}
                  />
                </div>
                <div className="hidden md:block w-px bg-[#020483]"></div>
                <div className="flex-1">
                  <InfoItem
                    icon={CheckCircle}
                    label="Background Check Clear"
                    value={profile.backgroundCheckClear ? "Yes" : "No"}
                    isBoolean
                  />
                </div>
              </div>
            </div>

            {/* Edit Profile Button */}
            <div className="flex justify-center mt-8">
              <button
                onClick={() => navigate(`/admin/editProfile/${id}`)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-[#291be9] to-[#020483] text-white rounded-3xl hover:shadow-lg transition-all font-poppins"
              >
                <Edit className="h-4 w-4" />
                Edit Profile
              </button>
            </div>
          </div>
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
};

export default Profile;
