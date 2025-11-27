import React, { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import Background from "../assets/loginBackground.webp";
import Logo from "../assets/AEMFC-logo1.webp";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    try {
      const response = await axios.post(
        "https://localhost:7096/api/Auth/forgot-password",
        { email },
        { withCredentials: true }
      );

      if (response.data.status) {
        setSuccess(response.data.message);
        toast.success(response.data.message);
        sessionStorage.setItem("email", email);
        navigate("/reset-password");
      } else {
        setError(response.data.message || "Failed to send reset email.");
        toast.error(response.data.message || "Failed to send reset email.");
      }
    } catch {
      setError("An error occurred while sending reset email.");
      toast.error("An error occurred while sending reset email.");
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
              Forgot Password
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

          {/* Email Input */}
          <div className="flex flex-col">
            <label className="mb-1 text-sm">Email</label>
            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 bg-white/10 border border-white/30
                         rounded-xl focus:ring-2 focus:ring-white/50 outline-none
                         placeholder-white/50"
              required
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="mt-2 bg-white/20 hover:bg-white/30 py-2 rounded-xl
                       shadow-lg transition font-medium text-white"
          >
            Send Reset OTP
          </button>

          <p className="text-xs text-white/80 mt-4 text-center">
            Enter your email to receive a password reset OTP.
          </p>
        </form>
      </div>
    </div>
  );
}
