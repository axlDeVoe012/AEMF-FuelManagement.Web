import React, { useState, useRef } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Eye, EyeOff } from "lucide-react";
import Background from "../assets/loginBackground.webp";
import Logo from "../assets/AEMFC-logo1.webp";
import { useNavigate } from "react-router-dom";

export default function ResetPassword() {
  const [email] = useState(sessionStorage.getItem("email") || "");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const inputRefs = useRef([]);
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
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    setPasswordStrength(strength);
  };

  // Update newPassword state and check strength
  const handleNewPasswordChange = (e) => {
    const value = e.target.value;
    setNewPassword(value);
    checkPasswordStrength(value);
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < otp.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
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

    try {
      const response = await axios.post(
        "https://localhost:7096/api/auth/reset-password",
        {
          Email: email,
          Otp: otp.join(""),
          NewPassword: newPassword,
        },
        { withCredentials: true }
      );

      if (response.data.status) {
        setSuccess("Password reset successfully. You will be logged out...");
        toast.success(response.data.message);

        // Clear session and redirect to login
        setTimeout(() => {
          sessionStorage.clear();
          navigate("/login");
        }, 2000);
      } else {
        setError(response.data.message || "Password reset failed.");
        toast.error(response.data.message || "Password reset failed.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "An error occurred while resetting password."
      );
      toast.error(
        err.response?.data?.message ||
          "An error occurred while resetting password."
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
              Reset Your Password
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

          {/* OTP */}
          <div className="flex flex-col">
            <label className="mb-1 text-sm">OTP Code</label>
            <div className="flex justify-center gap-4 mb-4">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  className="w-14 h-14 text-center text-lg font-semibold text-white
                             bg-white/10 border border-white/30 rounded-xl
                             outline-none shadow-md focus:ring-2 focus:ring-white
                             focus:border-white transition-all backdrop-blur-sm"
                />
              ))}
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

          {/* Submit Button */}
          <button
            type="submit"
            className="mt-2 bg-white/20 hover:bg-white/30 py-2 rounded-xl
                       shadow-lg transition font-medium text-white"
          >
            Reset Password
          </button>

          <p className="text-xs text-white/80 mt-4 text-center">
            Enter the OTP and your new password to reset.
          </p>
        </form>
      </div>
    </div>
  );
}
