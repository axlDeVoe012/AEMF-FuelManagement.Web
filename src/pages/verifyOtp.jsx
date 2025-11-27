import React from "react";
import { OTPVerificationStyled } from "../components/OTPVerificationStyled.jsx";
import Background from "../assets/loginBackground.webp";
import axios from "axios";
import { toast, Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { handleError, handleSuccess } from "../components/Common/SwalAlert.jsx";

function VerifyOtp() {
  const navigate = useNavigate();

  const handleSend = async (e, { email, otp, rememberMe }) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "https://localhost:7096/api/auth/verify-otp",
        { email, otp, rememberMe },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.mustChangePassword) {
        navigate("/change-password");
      } else {
        console.log("OTP verify response:", response.data); // 👈 Debug log

        if (response.data.status) {
          const name = response.data.user.name || "User";
          const surname = response.data.user.surname || "Surname";
          const role = response.data.user.role || "user";

          sessionStorage.setItem("name", name);
          sessionStorage.setItem("surname", surname);
          sessionStorage.setItem("role", role);
          // Set first login time only once per day
          const today = new Date().toDateString();

          const storedDate = localStorage.getItem("loginDate");

          if (storedDate !== today) {
            localStorage.setItem("loginDate", today);

            localStorage.setItem("firstLoginTime", Date.now().toString());
          }

          handleSuccess("loged in succesfully.");

          switch (role) {
            case "admin":
              navigate("/admindashboard");
              break;
            case "manager":
              navigate("/managerdashboard");
              break;
            case "driver":
              navigate("/driver/dashboard");
              break;
            default:
              navigate("/unauthorized");
          }
        } else {
          handleError(response.data.message || "Invalid OTP");
        }
      }
    } catch (error) {
      handleError("Failed to verify");
      console.error("OTP Verification error:", error);
    }
  };

  const handleResend = async (e, { email }) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "https://localhost:7096/api/Auth/resend-otp",
        { email },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        handleSuccess(response.data.message);
      } else {
        handleError(response.data.message);
      }
    } catch (error) {
      handleError("Something went wrong failed to resend otp");
      console.error("OTP Verification error:", error);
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
      <div className="bg-transparent">
        <OTPVerificationStyled
          handleSend={handleSend}
          handleResend={handleResend}
        />{" "}
        {/*  Dont forget to do handle re-send function and logout */}
      </div>
    </div>
  );
}

export default VerifyOtp;
