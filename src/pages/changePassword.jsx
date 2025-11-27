import React, { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import Background from "../assets/loginBackground.webp";
import Logo from "../assets/AEMFC-logo1.webp";

export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [isMatching, setIsMatching] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  /**
   * Evaluates the strength of a password based on common security criteria.
   * @param {string} password - The password string to evaluate.
   * @returns {number} Strength level from 0 to 4, where 4 is the strongest.
   * Criteria: length >=8, uppercase letter, lowercase letter, number, special character.
   */
  const checkPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[!@#$%^&*()_+\-=[]{};"':\\|,.<>?]/.test(password)) strength++;
    setPasswordStrength(strength);
  };

  /**
   * Checks if the new password and confirm password match.
   * Updates the isMatching state accordingly.
   */
  const checkPasswordsMatch = () => {
    setIsMatching(newPassword === confirmPassword);
  };

  // Update newPassword state and check strength and match
  const handleNewPasswordChange = (e) => {
    const value = e.target.value;
    setNewPassword(value);
    checkPasswordStrength(value);
    checkPasswordsMatch();
  };

  // Update confirmPassword state and check match
  const handleConfirmPasswordChange = (e) => {
    const value = e.target.value;
    setConfirmPassword(value);
    checkPasswordsMatch();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (passwordStrength < 4) {
      setError(
        "Password must be strong (at least 8 chars, uppercase, lowercase, number, special char)."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const response = await axios.post(
        "https://localhost:7096/api/auth/change-password",
        {
          CurrentPassword: currentPassword,
          NewPassword: newPassword,
        },
        { withCredentials: true }
      );

      setSuccess("Password changed successfully. You will be logged out...");
      if (response.data.status) {
        toast.success(response.data.message);

        switch (sessionStorage.getItem("role")) {
          case "admin":
            navigate("/admindashboard");
            break;
          case "manager":
            navigate("/managerdashboard");
            break;
          case "driver":
            navigate("/driverDashboard");
            break;
          default:
            navigate("/");
        }
      }

      // Clear password fields
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      // ✅ Force logout after a short delay (to let user see success message)
      setTimeout(() => {
        sessionStorage.clear(); // remove accessToken and user info
        window.location.href = "/login"; // redirect to login page
      }, 2000);
    } catch (err) {
      setError(
        err.response?.data || "An error occurred while changing password."
      );
    }
  };

  return (
    <div
      className="h-screen grid place-items-center"
      style={{
        backgroundImage: `url(${Background})`,
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
    >
      {/* Glassmorphism Overlay */}
      <div className="fixed inset-0 bg-black/30 backdrop-brightness-75 flex items-center justify-center">
        <form
          onSubmit={handleSubmit}
          className="w-[70%] max-w-lg flex flex-col gap-6
                     bg-[#EC3D24]/70 backdrop-blur-xl
                     border border-white/20 shadow-2xl rounded-3xl p-8 text-white"
        >
          {/* Logo & Title */}
          <div className="flex flex-col items-center mb-4">
            <img
              src={Logo}
              alt="Company Logo"
              className="w-16 h-16 mb-3 drop-shadow-lg"
            />
            <h1 className="text-2xl font-poppins tracking-wide drop-shadow-sm">
              Change Your Password
            </h1>
          </div>

          {error && (
            <div className="mb-4 text-sm text-red-300 p-2 rounded-lg bg-red-500/20">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 text-sm text-green-300 p-2 rounded-lg bg-green-500/20">
              {success}
            </div>
          )}

          {/* Current Password */}
          <div className="flex flex-col">
            <label className="mb-1 text-sm">Current Password</label>
            <div className="relative">
              <input
                type={showCurrentPassword ? "text" : "password"}
                placeholder="Enter your current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-4 py-2 bg-white/10 border border-white/30
                           rounded-xl focus:ring-2 focus:ring-white/50 outline-none
                           placeholder-white/50"
                required
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-2 top-2 text-white/80"
                tabIndex={-1}
              >
                {showCurrentPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div className="flex flex-col">
            <label className="mb-1 text-sm">New Password</label>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                placeholder="Enter your new password"
                value={newPassword}
                onChange={handleNewPasswordChange}
                className={`w-full px-4 py-2 bg-white/10 border rounded-xl focus:ring-2 focus:ring-white/50 outline-none placeholder-white/50 ${
                  passwordStrength >= 3 ? "border-green-400" : "border-red-400"
                }`}
                required
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-2 top-2 text-white/80"
                tabIndex={-1}
              >
                {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            <div className="mt-1">
              <div className="w-full bg-white/20 rounded-full h-3">
                <div
                  className={`h-3 rounded-full ${
                    passwordStrength >= 4
                      ? "bg-green-400"
                      : passwordStrength >= 2
                      ? "bg-yellow-400"
                      : "bg-red-400"
                  }`}
                  style={{ width: `${(passwordStrength / 4) * 80}%` }}
                ></div>
              </div>
              <p className="text-xs mt-1 text-white/80">
                {passwordStrength < 2
                  ? "Weak"
                  : passwordStrength < 4
                  ? "Medium"
                  : "Strong"}
              </p>
            </div>
          </div>

          {/* Confirm New Password */}
          <div className="flex flex-col">
            <label className="mb-1 text-sm">Confirm New Password</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                className={`w-full px-4 py-2 bg-white/10 border rounded-xl focus:ring-2 focus:ring-white/50 outline-none placeholder-white/50 ${
                  isMatching ? "border-green-400" : "border-red-400"
                }`}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-2 top-2 text-white/80"
                tabIndex={-1}
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="mt-2 bg-white/20 hover:bg-white/30 py-2 rounded-xl
                       shadow-lg transition font-medium text-white"
          >
            Update Password
          </button>

          <p className="text-xs text-white/80 mt-4 text-center">
            For security reasons, you will need to log in again after changing
            your password.
          </p>
        </form>
      </div>
    </div>
  );
}
