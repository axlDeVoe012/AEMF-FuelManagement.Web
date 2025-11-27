import React, { useState } from "react";
import api from "../api/axios";
import Background from "../assets/loginBackground.webp";
import Logo from "../assets/AEMFC-logo1.webp"; // Add your logo here
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { handleError, handleSuccess } from "../components/Common/SwalAlert";
import { Toaster } from "react-hot-toast";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const response = await api.post(
        "/Auth/login",
        { email, password, rememberMe },
        { withCredentials: true, validateStatus: () => true }
      );

      var message = response.data.message;
      if (response.data.status) {
        sessionStorage.setItem("rememberMe", rememberMe);
        sessionStorage.setItem("email", email);
        navigate("/verify-otp");
        handleSuccess(message);
      } else {
        handleError(message);
      }
    } catch (err) {
      handleError("Failed to connect to server");
      console.log(err);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        backgroundImage: `url(${Background})`,
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
    >
      <Toaster />
      {/* Glassmorphism Overlay */}
      <div className="fixed inset-0 bg-black/30 backdrop-brightness-75 flex items-center justify-center p-4">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-sm sm:max-w-md flex flex-col gap-4 sm:gap-6
                     bg-[#EC3D24]/70 backdrop-blur-xl
                     border border-white/20 shadow-2xl rounded-2xl sm:rounded-3xl
                     p-6 sm:p-8 text-white"
        >
          {/* Logo & Title */}
          <div className="flex flex-col items-center mb-2 sm:mb-4">
            <img
              src={Logo}
              alt="Company Logo"
              className="w-12 h-12 sm:w-16 sm:h-16 mb-2 sm:mb-3 drop-shadow-lg"
            />
            <h1 className="text-xl sm:text-2xl font-poppins tracking-wide drop-shadow-sm">
              Login
            </h1>
          </div>

          {/* Email */}
          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium">Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-4 py-3 bg-white/10 border border-white/30
                         rounded-xl focus:ring-2 focus:ring-white/50 outline-none
                         placeholder-white/50 text-base touch-manipulation"
              required
            />
          </div>

          {/* Password */}
          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/30
                           rounded-xl focus:ring-2 focus:ring-white/50 outline-none
                           placeholder-white/50 text-base touch-manipulation"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-1 touch-manipulation"
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0 text-sm">
            <label className="flex items-center gap-2 cursor-pointer touch-manipulation">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 accent-white/80 rounded touch-manipulation"
              />
              Remember Me
            </label>
            <a
              href="/forgot-password"
              className="text-white/80 hover:text-white underline underline-offset-2 text-sm touch-manipulation"
            >
              Forgot Password?
            </a>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="mt-2 bg-white/20 hover:bg-white/30 py-3 rounded-xl
                       shadow-lg transition font-medium text-white text-base
                       active:scale-95 touch-manipulation"
          >
            Login
          </button>

          {error && (
            <p className="text-red-300 text-sm mt-2 text-center bg-red-900/20 p-2 rounded-lg">
              {error}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export default Login;
