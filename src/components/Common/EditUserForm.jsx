import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { toast } from "react-hot-toast";
import { handleError, handleSuccess, handleEdit } from "./SwalAlert";

export default function EditUserForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    UserName: "",
    Email: "",
    PhoneNumber: "",
    Name: "",
    Surname: "",
    ID_Number: "",
    Sex: "",
    IsActived: true,
    Role: "driver",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUser();
  }, [id]);

  const fetchUser = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(
        `https://localhost:7096/api/Users/get-UserById?id=${id}`,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );
      const res = await api.get(
        `https://localhost:7096/api/Users/get-ProfileById?profileId=${response.data.user.profileId}`,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      const profile = res.data.profile;
      if (response.data.status) {
        const user = response.data.user;
        setFormData({
          UserName: user.userName || "",
          Email: user.email || "",
          PhoneNumber: user.phoneNumber || "",
          Name: user.name || "",
          Surname: user.surname || "",
          ID_Number: user.iD_Number || "",
          Sex: user.sex || "",
          TemporaryPassword: user.TemporaryPassword || "12345678",
          Profile: profile,
          IsActived: user.isActived !== undefined ? user.isActived : true,
          Role:
            user.role === 0 ? "admin" : user.role === 2 ? "manager" : "driver",
        });
      } else {
        setError(response.data.message || "Failed to fetch user");
        handleError(response.data.message);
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
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Basic validation
    if (
      !formData.UserName ||
      !formData.Email ||
      !formData.Name ||
      !formData.Surname
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    const result = await handleEdit();
    if (!result.isConfirmed) return;

    try {
      const payload = {
        Id: id,
        ...formData,
      };
      const response = await api.put(
        `https://localhost:7096/api/Users/update-User?userId=${id}`,
        payload,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        setSuccess("User updated successfully");
        handleSuccess(response.data.message);
        // Navigate back to user list
        navigate("/admin/users");
      } else {
        setError("Failed to update user");
        handleError("Failed to update user");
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
          <p className="mt-4 text-gray-600">Loading user data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="rounded-2xl bg-gray-50 backdrop-blur-xl shadow-lg shadow-indigo-950 p-8">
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
          {/* User Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold font-poppins mb-4">
              User Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 text-sm mb-1">Name</label>
                <input
                  type="text"
                  name="Name"
                  value={formData.Name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Surname
                </label>
                <input
                  type="text"
                  name="Surname"
                  value={formData.Surname}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Username
                </label>
                <input
                  type="text"
                  name="UserName"
                  value={formData.UserName}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="Email"
                  value={formData.Email}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  name="PhoneNumber"
                  value={formData.PhoneNumber}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  ID Number
                </label>
                <input
                  type="text"
                  name="ID_Number"
                  value={formData.ID_Number}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">Sex</label>
                <select
                  name="Sex"
                  value={formData.Sex}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                >
                  <option value="">Select</option>
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">Role</label>
                <select
                  name="Role"
                  value={formData.Role}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                >
                  <option value="driver">Driver</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Is Active
                </label>
                <input
                  type="checkbox"
                  name="IsActived"
                  checked={formData.IsActived}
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
            Update User
          </button>
        </form>
      </div>
    </div>
  );
}
