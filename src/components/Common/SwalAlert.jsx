import Swal from "sweetalert2";

const gradientBackground = "linear-gradient(135deg, #EC3D24, #4338CA)";
const gradientBackgroundLight = "linear-gradient(135deg, #ffffff, #e7e9ff)";

// Button styles
const customButtons = {
  confirmButton: "swal2-confirm-custom",
  cancelButton: "swal2-cancel-custom",
};

// Inject custom CSS
const injectCustomStyles = () => {
  if (document.getElementById("swal2-custom-styles")) return;

  const style = document.createElement("style");
  style.id = "swal2-custom-styles";
  style.innerHTML = `
    .swal2-popup {
      transform: scale(0.7); /* 30% smaller */
      border-radius: 16px;
      padding: 1.2em !important;
      font-family: 'Inter', sans-serif;
      color: #fff;
      box-shadow: 0 10px 40px rgba(0,0,0,0.4);
      transition: all 0.25s ease-in-out;
    }

    .swal2-title {
      font-size: 1.2rem;
      font-weight: 700;
      margin-bottom: 0.5em;
    }

    .swal2-html-container {
      font-size: 0.9rem !important;
    }

    .swal2-confirm-custom, .swal2-cancel-custom {
      border: none !important;
      border-radius: 10px !important;
      padding: 0.45em 1em !important;
      font-size: 0.8rem !important;
      font-weight: 600;
      text-transform: uppercase;
      transition: all 0.2s ease-in-out;
    }

    .swal2-confirm-custom {
      background-color: #4338CA !important;
      color: #fff !important;
    }

    .swal2-cancel-custom {
      background-color: #EC3D24 !important;
      color: #fff !important;
    }

    .swal2-confirm-custom:hover {
      background-color: #5b4ff5 !important;
      transform: scale(1.07);
    }

    .swal2-cancel-custom:hover {
      background-color: #ff4f3a !important;
      transform: scale(1.07);
    }

    .swal2-footer a {
      color: #fff;
      text-decoration: underline;
      font-size: 0.8rem;
    }
  `;
  document.head.appendChild(style);
};

injectCustomStyles();

// ✅ SUCCESS ALERT
const handleSuccess = (message) => {
  Swal.fire({
    icon: "success",
    title: "Success!",
    text: message,
    background: gradientBackgroundLight,
    color: "#333",
    backdrop: "rgba(255, 255, 255, 0.8)", // Light backdrop
    timer: 3000,
  });
};

// ❌ ERROR ALERT
const handleError = (message) => {
  Swal.fire({
    icon: "error",
    title: "Oops...",
    text: message,
    footer: '<a href="#">Why do I have this issue?</a>',
    background: gradientBackground,
    color: "#fff",
    backdrop: "rgba(0, 0, 0, 0.85)", // Dark backdrop
    timer: 2000,
  });
};

// ⚙️ EDIT ALERT
const handleEdit = () => {
  return Swal.fire({
    title: "Are you sure?",
    text: "You want to edit this item?",
    icon: "question",
    background: gradientBackground,
    color: "#fff",
    showCancelButton: true,
    confirmButtonText: "Yes, edit it!",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#4338CA",
    cancelButtonColor: "#EC3D24",
    backdrop: "rgba(0, 0, 0, 0.8)",
  });
};

// 🗑 DELETE ALERT
const handleDelete = () => {
  return Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    background: gradientBackground,
    color: "#fff",
    showCancelButton: true,
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#4338CA",
    cancelButtonColor: "#EC3D24",
    backdrop: "rgba(0, 0, 0, 0.8)",
  });
};

export { handleSuccess, handleError, handleEdit, handleDelete };
