import React, { useState, useRef, useEffect } from "react";
import { ShieldCheck } from "lucide-react";
import Logo from "../assets/AEMFC-logo1.webp"; // Add your logo here

export function OTPVerificationStyled({ handleSend, handleResend }) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(0); // Timer in seconds
  const inputRefs = useRef([]);

  const email = sessionStorage.getItem("email");
  const rememberMe = sessionStorage.getItem("rememberMe");
  const rem = rememberMe === "true";

  // --- Timer Logic ---
  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // --- Input Handlers ---
  const handleChange = (index, value) => {
    // Allow only numbers
    if (isNaN(value)) return;

    const newOtp = [...otp];
    // Take the last character if multiple entered (unless pasting, which is handled separately)
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    // Move focus to next input
    if (value && index < otp.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Trigger submit if full
    const combinedOtp = newOtp.join("");
    if (combinedOtp.length === 6 && newOtp.every((d) => d !== "")) {
      handleSend(
        { preventDefault: () => {} },
        { email, otp: combinedOtp, rememberMe: rem }
      );
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6).split("");

    // Filter only numbers
    const cleanData = pastedData.filter((char) => !isNaN(char) && char !== " ");

    if (cleanData.length > 0) {
      const newOtp = [...otp];
      cleanData.forEach((char, i) => {
        if (i < 6) newOtp[i] = char;
      });
      setOtp(newOtp);

      // Focus the next empty slot or the last slot
      const nextIndex = Math.min(cleanData.length, 5);
      inputRefs.current[nextIndex]?.focus();

      // Auto submit if we have 6 digits
      if (newOtp.every((d) => d !== "") && newOtp.length === 6) {
        handleSend(
          { preventDefault: () => {} },
          { email, otp: newOtp.join(""), rememberMe: rem }
        );
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const OnResend = () => {
    if (resendTimer > 0) return;

    setResendTimer(120); // Set 2 minutes (120 seconds)
    handleResend({ preventDefault: () => {} }, { email });
  };

  const storedEmail = sessionStorage.getItem("email") || "User@gmail.com";

  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent p-4">
      {/* Mobile: w-full
         Desktop: max-w-md
      */}
      <div className="relative w-full max-w-md rounded-3xl shadow-2xl border border-white/20 bg-[#EC3D24]/70 backdrop-blur-xl overflow-hidden transition-all duration-300">
        {/* Content Container - Reduced padding on mobile */}
        <div className="relative z-10 px-6 py-10 sm:px-8 sm:py-14">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center">
              <img
                src={Logo}
                alt="Company Logo"
                className="w-12 h-12 sm:w-16 sm:h-16 mb-2 sm:mb-3 drop-shadow-lg"
              />
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold font-poppins text-white mb-3 drop-shadow">
              Enter verification code
            </h1>
            <p className="text-white/80 text-xs sm:text-sm">
              We emailed you a verification code to <br />
              <span className="text-white font-medium break-all">
                {storedEmail}
              </span>
            </p>
          </div>

          {/* OTP Input Fields */}
          <div className="flex justify-center gap-2 sm:gap-4 mb-8">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className="w-10 h-12 sm:w-14 sm:h-14 text-center text-lg sm:text-xl font-semibold text-white 
                           bg-white/10 border border-white/30 rounded-lg sm:rounded-xl 
                           outline-none shadow-md focus:ring-2 focus:ring-white 
                           focus:border-white transition-all backdrop-blur-sm caret-white"
              />
            ))}
          </div>

          {/* Resend Section with Timer */}
          <div className="text-center mb-8">
            <span className="text-white/70 text-sm">Didn't get the code? </span>
            <button
              onClick={OnResend}
              disabled={resendTimer > 0}
              className={`text-sm font-medium transition-all ${
                resendTimer > 0
                  ? "text-white/50 cursor-not-allowed no-underline"
                  : "text-white/90 underline underline-offset-2 hover:text-white cursor-pointer"
              }`}
            >
              {resendTimer > 0
                ? `Resend in ${formatTime(resendTimer)}`
                : "Resend"}
            </button>
          </div>

          {/* Terms */}
          <div className="text-center">
            <p className="text-white/60 text-[10px] sm:text-xs leading-relaxed">
              By continuing, you agree to our{" "}
              <button className="text-white/80 underline hover:text-white transition">
                Terms of Service
              </button>{" "}
              &{" "}
              <button className="text-white/80 underline hover:text-white transition">
                Privacy Policy
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
