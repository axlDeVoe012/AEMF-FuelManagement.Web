import { useState, useEffect } from "react";
import UnderCon from "../../assets/underconstraction.gif";
import { DynamicTwoPaneSidebar } from "./Sidebar/DynamicTwoPaneSidebar";

const ComingSoon = () => {
  const [text, setText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);
  const [typingSpeed, setTypingSpeed] = useState(150);

  const message = "This Feature is Coming Soon...";

  useEffect(() => {
    const handleTyping = () => {
      const currentFullText = message;

      setText(
        isDeleting
          ? currentFullText.substring(0, text.length - 1)
          : currentFullText.substring(0, text.length + 1)
      );

      setTypingSpeed(isDeleting ? 50 : 150);

      if (!isDeleting && text === currentFullText) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && text === "") {
        setIsDeleting(false);
        setLoopNum(loopNum + 1);
      }
    };

    const timer = setTimeout(handleTyping, typingSpeed);

    return () => clearTimeout(timer);
  }, [text, isDeleting, loopNum, typingSpeed]);

  return (
    <DynamicTwoPaneSidebar initialRole={sessionStorage.getItem("role")}>
      {/* Main Container Changes:
          1. h-screen: Forces exact viewport height (no more, no less).
          2. overflow-hidden: Disables scrolling completely.
          3. m-0 p-0: Removes any potential spacing around the edges.
      */}
      <div className="h-screen w-full overflow-hidden m-0 p-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#4338CA] to-[#EC3D24]">
        {/* --- Typing Text Section --- */}
        <div className="flex items-center justify-center text-center mb-6">
          {/* Note: I changed text-slate-500 to text-white for visibility on the dark gradient */}
          <h1 className="text-3xl md:text-5xl font-poppins font-bold text-white drop-shadow-md">
            {text}
            <span className="animate-pulse text-white">|</span>
          </h1>
        </div>

        {/* --- Image Section --- */}
        <div className="relative group w-full max-w-3xl px-4">
          {/* Glow Effect */}
          <div className="absolute -inset-1 bg-black/30 rounded-xl blur-lg transition duration-500"></div>

          {/* Image Container */}
          <div className="relative bg-white/10 backdrop-blur-sm rounded-xl overflow-hidden border-4 border-white/20 shadow-2xl aspect-video flex items-center justify-center">
            <img
              src={UnderCon}
              alt="Coming Soon Feature"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* --- Footer Text --- */}
        <p className="mt-10 text-white/80 text-sm md:text-base font-poppins font-medium uppercase tracking-widest drop-shadow-sm">
          Stay Tuned
        </p>
      </div>
    </DynamicTwoPaneSidebar>
  );
};

export default ComingSoon;
