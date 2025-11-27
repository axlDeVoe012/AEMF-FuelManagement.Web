import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Unauthorized() {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(prev => prev - 1);
    }, 1000);

    //clear session storage and log out user
    const timeout = setTimeout(() => {
      sessionStorage.clear();
      navigate("/login");
    }, 10000); // 10 seconds

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [navigate]);

  return (
    <div className="bg-linear-to-r/shorter from-[#EC3D24] to-[#4338CA] h-screen grid place-content-center">
      <div className="justify-items-center text-center">
        <h2 className="text-[#4338CA] font-poppins text-4xl">Error 401: Unauthorized</h2>
        <p className="text-neutral-300 font-poppins mt-2">
          You do not have permission to access this resource. You will be logged out and redirected to the login page in{" "}
          <strong>{countdown}</strong> second{countdown !== 1 ? "s" : ""}.
        </p>
      </div>
    </div>
  );
}
