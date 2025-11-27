import React from "react";
import "../index.css";
import Logo from "../assets/AEMFC-logo1.webp";
import { useNavigate } from "react-router-dom";
import HomeVideo from "../assets/home.webm";

export default function Home() {
  const navigate = useNavigate();

  const handleNavigation = (e) => {
    e.preventDefault();
    navigate("/login");
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between">
      {/* Background video */}
      <video
        src={HomeVideo}
        autoPlay
        loop
        muted
        playsInline
        className="absolute top-0 left-0 w-full h-full object-cover"
      />

      {/* Overlay for readability */}
      <div className="absolute top-0 left-0 w-full h-full bg-black/40"></div>

      {/* Centered logo + welcome message */}
      <div className="flex flex-col justify-center items-center flex-grow relative z-10">
        <img src={Logo} alt="Logo" className="w-48 h-48 mb-6 animate-fade-in" />
        <h1 className="text-white text-4xl md:text-5xl font-dmserif text-center animate-fade-in">
          Welcome to the Fuel Management System
        </h1>
      </div>

      {/* Login button at bottom */}
      <div className="relative z-10 flex justify-center pb-12">
        <button
          onClick={handleNavigation}
          className="bg-[#3f2ef5] dark:text-white w-36 h-9 font-mono rounded-3xl text-md text-center hover:bg-linear-to-r from-[#e92300] to-[#EC3D24] transition-colors duration-300 font-poppins"
        >
          Login
        </button>
      </div>

      {/* Tailwind animation styles */}
      <style>
        {`
          @keyframes fadeIn {
            0% { opacity: 0; transform: translateY(-20px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fadeIn 1.5s ease-out forwards;
          }
        `}
      </style>
    </div>
  );
}
