import React, { useState, useEffect } from "react";
import api from "../../api/axios";
import { toast, Toaster } from "react-hot-toast";
import { handleError, handleSuccess } from "./SwalAlert";
import Swal from "sweetalert2";

export default function AddUserForm() {
  const [formData, setFormData] = useState({
    UserName: "",
    Email: "",
    PhoneNumber: "",
    Name: "",
    Surname: "",
    ID_Number: "",
    Sex: "",
    RequireMfa: false,
    Role: "",
    TemporaryPassword: "",
    Profile: {
      AuthorizedVehicleType: "",
      LicenseType: "",
      LicenseExpDate: "",
      YearsOfExperience: 0,
      ProfileImageUrl: "",
      Address: "",
      City: "",
      Country: "",
      ComplianceTags: "",
      HasProfessionalDrivingPermit: false,
      PrdpExpiryDate: "",
      MedicalFitnessPassed: false,
      MedicalFitnessExpiryDate: "",
      EyeTestPassed: false,
      EyeTestDate: "",
      DrugAndAlcoholTestCurrent: false,
      DrugTestExpiryDate: "",
      SafetyTrainingCompleted: false,
      SafetyTrainingDate: "",
      HasCertificateOfCompetence: false,
      CompetenceCertificateExpiry: "",
      HasMachineCertifications: false,
      YearAquired: "",
      BackgroundCheckClear: false,
      PPETrainingCompleted: false,
      PPETrainingDate: "",
    },
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedTags, setSelectedTags] = useState([]);

  // Dropdown options
  const authorizedVehicleType = ["Light", "Medium", "Heavy"];
  const licenseTypes = [
    "Code A1",
    "Code A",
    "Code B (Code 08)",
    "Code EB (Code 08E)",
    "Code C1 (Code 10)",
    "Code EC1 (Code 10E)",
    "Code C (Code 11)",
    "Code EC (Code 14)",
    "Code D1",
    "Code D",
  ];
  const countries = [
    "Afghanistan",
    "Albania",
    "Algeria",
    "Andorra",
    "Angola",
    "Antigua and Barbuda",
    "Argentina",
    "Armenia",
    "Australia",
    "Austria",
    "Azerbaijan",
    "Bahamas",
    "Bahrain",
    "Bangladesh",
    "Barbados",
    "Belarus",
    "Belgium",
    "Belize",
    "Benin",
    "Bhutan",
    "Bolivia",
    "Bosnia and Herzegovina",
    "Botswana",
    "Brazil",
    "Brunei",
    "Bulgaria",
    "Burkina Faso",
    "Burundi",
    "Cabo Verde",
    "Cambodia",
    "Cameroon",
    "Canada",
    "Central African Republic",
    "Chad",
    "Chile",
    "China",
    "Colombia",
    "Comoros",
    "Congo (Congo-Brazzaville)",
    "Congo (Democratic Republic) (Congo-Kinshasa)",
    "Costa Rica",
    "Croatia",
    "Cuba",
    "Cyprus",
    "Czech Republic (Czechia)",
    "Denmark",
    "Djibouti",
    "Dominica",
    "Dominican Republic",
    "Ecuador",
    "Egypt",
    "El Salvador",
    "Equatorial Guinea",
    "Eritrea",
    "Estonia",
    "Eswatini",
    "Ethiopia",
    "Fiji",
    "Finland",
    "France",
    "Gabon",
    "Gambia",
    "Georgia",
    "Germany",
    "Ghana",
    "Greece",
    "Grenada",
    "Guatemala",
    "Guinea",
    "Guinea-Bissau",
    "Guyana",
    "Haiti",
    "Honduras",
    "Hungary",
    "Iceland",
    "India",
    "Indonesia",
    "Iran",
    "Iraq",
    "Ireland",
    "Israel",
    "Italy",
    "Ivory Coast",
    "Jamaica",
    "Japan",
    "Jordan",
    "Kazakhstan",
    "Kenya",
    "Kiribati",
    "Korea (North)",
    "Korea (South)",
    "Kuwait",
    "Kyrgyzstan",
    "Laos",
    "Latvia",
    "Lebanon",
    "Lesotho",
    "Liberia",
    "Libya",
    "Liechtenstein",
    "Lithuania",
    "Luxembourg",
    "Madagascar",
    "Malawi",
    "Malaysia",
    "Maldives",
    "Mali",
    "Malta",
    "Marshall Islands",
    "Mauritania",
    "Mauritius",
    "Mexico",
    "Micronesia",
    "Moldova",
    "Monaco",
    "Mongolia",
    "Montenegro",
    "Morocco",
    "Mozambique",
    "Myanmar (Burma)",
    "Namibia",
    "Nauru",
    "Nepal",
    "Netherlands",
    "New Zealand",
    "Nicaragua",
    "Niger",
    "Nigeria",
    "North Macedonia",
    "Norway",
    "Oman",
    "Pakistan",
    "Palau",
    "Panama",
    "Papua New Guinea",
    "Paraguay",
    "Peru",
    "Philippines",
    "Poland",
    "Portugal",
    "Qatar",
    "Romania",
    "Russia",
    "Rwanda",
    "Saint Kitts and Nevis",
    "Saint Lucia",
    "Saint Vincent and the Grenadines",
    "Samoa",
    "San Marino",
    "Sao Tome and Principe",
    "Saudi Arabia",
    "Senegal",
    "Serbia",
    "Seychelles",
    "Sierra Leone",
    "Singapore",
    "Slovakia",
    "Slovenia",
    "Solomon Islands",
    "Somalia",
    "South Africa",
    "South Sudan",
    "Spain",
    "Sri Lanka",
    "Sudan",
    "Suriname",
    "Sweden",
    "Switzerland",
    "Syria",
    "Taiwan",
    "Tajikistan",
    "Tanzania",
    "Thailand",
    "Timor-Leste",
    "Togo",
    "Tonga",
    "Trinidad and Tobago",
    "Tunisia",
    "Turkey",
    "Turkmenistan",
    "Tuvalu",
    "Uganda",
    "Ukraine",
    "United Arab Emirates",
    "United Kingdom",
    "United States",
    "Uruguay",
    "Uzbekistan",
    "Vanuatu",
    "Vatican City",
    "Venezuela",
    "Vietnam",
    "Yemen",
    "Zambia",
    "Zimbabwe",
  ];

  const complianceTags = [
    "SAFE", // Safety Compliant
    "DAF", // Drug & Alcohol Free
    "PPE", // PPE Equipped
    "TRAIN", // Machine/Vehicle Trained
    "CERT", // Certified Operator
    "INSPECT", // Equipment Inspected
    "EMERG", // Emergency Procedures Trained
    "LOADSAFE", // Load & Safety Compliant
    "COMM", // Communication Certified
    "PRDP", // Professional Driving Permit
    "HRISK", // High-Risk Operations Trained
  ];

  // Select All functionality for checkboxes
  const profileCheckboxes = [
    "HasProfessionalDrivingPermit",
    "MedicalFitnessPassed",
    "EyeTestPassed",
    "DrugAndAlcoholTestCurrent",
    "SafetyTrainingCompleted",
    "HasCertificateOfCompetence",
    "HasMachineCertifications",
    "BackgroundCheckClear",
    "PPETrainingCompleted",
  ];

  const handleSelectAll = (selectAll) => {
    setFormData((prev) => ({
      ...prev,
      Profile: {
        ...prev.Profile,
        ...profileCheckboxes.reduce((acc, field) => {
          acc[field] = selectAll;
          return acc;
        }, {}),
      },
    }));
  };

  const handleTagSelect = (tag) => {
    setSelectedTags((prev) => {
      const newTags = prev.includes(tag)
        ? prev.filter((t) => t !== tag)
        : [...prev, tag];
      setFormData((prevForm) => ({
        ...prevForm,
        Profile: {
          ...prevForm.Profile,
          ComplianceTags: newTags.join(", "),
        },
      }));
      return newTags;
    });
  };

  // Auto-generate username
  useEffect(() => {
    if (formData.Name && formData.Surname) {
      setFormData((prev) => ({
        ...prev,
        UserName: `${formData.Name.toLowerCase()}.${formData.Surname.toLowerCase()}`,
      }));
    }
  }, [formData.Name, formData.Surname]);

  // Validate form and set isFormValid
  useEffect(() => {
    const requiredFields = [
      "Name",
      "Surname",
      "UserName",
      "Email",
      "PhoneNumber",
      "ID_Number",
      "Sex",
      "Role",
      "TemporaryPassword",
    ];
    const isValid =
      requiredFields.every(
        (field) => formData[field] && formData[field].trim() !== ""
      ) &&
      (!formData.ID_Number || formData.ID_Number.length === 13);
    // setIsFormValid(isValid); // Removed unused variable
  }, [formData]);

  const generatePassword = () => {
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const digits = "0123456789";
    const specials = "!@#$%^&*";

    let password = "";
    // Ensure at least one of each type
    password += uppercase.charAt(Math.floor(Math.random() * uppercase.length));
    password += lowercase.charAt(Math.floor(Math.random() * lowercase.length));
    password += digits.charAt(Math.floor(Math.random() * digits.length));
    password += specials.charAt(Math.floor(Math.random() * specials.length));

    // Fill the rest to 12 characters
    const allChars = uppercase + lowercase + digits + specials;
    for (let i = 4; i < 12; i++) {
      password += allChars.charAt(Math.floor(Math.random() * allChars.length));
    }

    // Shuffle the password to randomize order
    const passwordArray = password.split("");
    for (let i = passwordArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [passwordArray[i], passwordArray[j]] = [
        passwordArray[j],
        passwordArray[i],
      ];
    }
    password = passwordArray.join("");

    setFormData((prev) => ({ ...prev, TemporaryPassword: password }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let newValue;
    if (name.startsWith("Profile.")) {
      const profileField = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        Profile: {
          ...prev.Profile,
          [profileField]:
            type === "checkbox"
              ? checked
              : type === "number"
              ? parseInt(value) || 0
              : value,
        },
      }));
      newValue =
        type === "checkbox"
          ? checked
          : type === "number"
          ? parseInt(value) || 0
          : value;
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]:
          type === "checkbox"
            ? checked
            : type === "number"
            ? parseInt(value) || 0
            : value,
      }));
      newValue =
        type === "checkbox"
          ? checked
          : type === "number"
          ? parseInt(value) || 0
          : value;
    }

    // Real-time validation
    const requiredFields = [
      "Name",
      "Surname",
      "Email",
      "PhoneNumber",
      "ID_Number",
      "Sex",
      "Role",
      "TemporaryPassword",
    ];
    if (
      requiredFields.includes(name) &&
      (!newValue || newValue.toString().trim() === "")
    ) {
      toast.error("This field is required", { duration: 2000 });
    }
    if (name === "ID_Number" && newValue.length > 13) {
      Swal.fire({
        icon: "error",
        title: "Invalid ID Number",
        text: "ID Number must be exactly 13 digits.",
        background: "linear-gradient(to bottom right, #291be9, #020483)",
        color: "white",
        customClass: {
          popup: "swal2-popup-custom",
        },
        didOpen: () => {
          const popup = Swal.getPopup();
          if (popup) {
            popup.style.fontFamily = "Poppins, sans-serif";
          }
        },
      });
    } else if (name === "ID_Number" && newValue.length === 13) {
      if (!/^\d+$/.test(newValue)) {
        Swal.fire({
          icon: "error",
          title: "Invalid ID Number",
          text: "ID Number must contain only digits.",
          background: "linear-gradient(to bottom right, #291be9, #020483)",
          color: "white",
          customClass: {
            popup: "swal2-popup-custom",
          },
          didOpen: () => {
            const popup = Swal.getPopup();
            if (popup) {
              popup.style.fontFamily = "Poppins, sans-serif";
            }
          },
        });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Specific validation for required fields
    const requiredFields = [
      { field: "Name", value: formData.Name, message: "Name is required" },
      {
        field: "Surname",
        value: formData.Surname,
        message: "Surname is required",
      },
      {
        field: "UserName",
        value: formData.UserName,
        message: "Username is required",
      },
      { field: "Email", value: formData.Email, message: "Email is required" },
      {
        field: "TemporaryPassword",
        value: formData.TemporaryPassword,
        message: "Temporary Password is required",
      },
    ];

    for (const { field, value, message } of requiredFields) {
      if (!value || value.trim() === "") {
        setError(message);
        return;
      }
    }

    // Validate ID_Number to be exactly 13 digits
    if (formData.ID_Number && formData.ID_Number.length !== 13) {
      setError("ID Number must be exactly 13 digits.");
      return;
    }

    try {
      const payload = { ...formData };
      // Convert empty date strings to null for nullable DateTime fields
      const dateFields = [
        "Profile.LicenseExpDate",
        "Profile.PrdpExpiryDate",
        "Profile.MedicalFitnessExpiryDate",
        "Profile.EyeTestDate",
        "Profile.DrugTestExpiryDate",
        "Profile.SafetyTrainingDate",
        "Profile.CompetenceCertificateExpiry",
        "Profile.PPETrainingDate",
      ];
      dateFields.forEach((field) => {
        const keys = field.split(".");
        if (keys.length === 2) {
          if (payload.Profile[keys[1]] === "") {
            payload.Profile[keys[1]] = null;
          }
        }
      });
      const response = await api.post(
        "https://localhost:7096/api/Users/create-user",
        payload,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        setSuccess("User created successfully");
        handleSuccess(response.data.message);
        // Reset form
        setFormData({
          UserName: "",
          Email: "",
          PhoneNumber: "",
          Name: "",
          Surname: "",
          ID_Number: "",
          Sex: "",
          RequireMfa: false,
          Role: "",
          TemporaryPassword: "",
          Profile: {
            AuthorizedVehicleType: "",
            LicenseType: "",
            LicenseExpDate: "",
            YearsOfExperience: 0,
            ProfileImageUrl: "",
            Address: "",
            City: "",
            Country: "",
            ComplianceTags: "",
            HasProfessionalDrivingPermit: false,
            PrdpExpiryDate: "",
            MedicalFitnessPassed: false,
            MedicalFitnessExpiryDate: "",
            EyeTestPassed: false,
            EyeTestDate: "",
            DrugAndAlcoholTestCurrent: false,
            DrugTestExpiryDate: "",
            SafetyTrainingCompleted: false,
            SafetyTrainingDate: "",
            HasCertificateOfCompetence: false,
            CompetenceCertificateExpiry: "",
            HasMachineCertifications: false,
            YearAquired: "",
            BackgroundCheckClear: false,
            PPETrainingCompleted: false,
            PPETrainingDate: "",
          },
        });
      } else {
        setError("Failed to add user");
        handleError("Failed to add new user");
      }
    } catch (error) {
      setError("Failed to connect to server");
      handleError("Failed to connect to server");
      console.error(error);
    }
  };

  return (
    <div className="w-full">
      <div className="rounded-2xl bg-gray-50 backdrop-blur-xl shadow-lg shadow-indigo-950 p-8">
        {error && (
          <div
            className="mb-4 text-sm text-white p-2 rounded-lg"
            style={{ backgroundColor: "#EC3D24" }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            className="mb-4 text-sm text-white p-2 rounded-lg"
            style={{ backgroundColor: "#4338CA" }}
          >
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 font-poppins">
          {/* User Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold font-poppins mb-4">
              User Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Name <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  type="text"
                  name="Name"
                  value={formData.Name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Surname <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  type="text"
                  name="Surname"
                  value={formData.Surname}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Username <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  type="text"
                  name="UserName"
                  value={formData.UserName}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Email <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  type="email"
                  name="Email"
                  value={formData.Email}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Phone Number <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  type="text"
                  name="PhoneNumber"
                  value={formData.PhoneNumber}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  ID Number <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  type="text"
                  name="ID_Number"
                  value={formData.ID_Number}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Sex <span style={{ color: "red" }}>*</span>
                </label>
                <select
                  name="Sex"
                  value={formData.Sex}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                >
                  <option value="">Select</option>
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Role <span style={{ color: "red" }}>*</span>
                </label>
                <select
                  name="Role"
                  value={formData.Role}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                >
                  <option value="">Select Role</option>
                  <option value="driver">Driver</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Require MFA
                </label>
                <input
                  type="checkbox"
                  name="RequireMfa"
                  checked={formData.RequireMfa}
                  onChange={handleChange}
                  className="mr-2"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Temporary Password <span style={{ color: "red" }}>*</span>
                </label>
                <div className="flex">
                  <input
                    type="text"
                    name="TemporaryPassword"
                    value={formData.TemporaryPassword}
                    onChange={handleChange}
                    className="flex-1 px-4 py-2 border rounded-l-lg focus:outline-none focus:ring-2"
                    style={{ borderColor: "#4338CA" }}
                    required
                  />
                  <button
                    type="button"
                    onClick={generatePassword}
                    className="px-4 py-2 bg-gray-200 rounded-r-lg hover:bg-gray-300"
                  >
                    Generate
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold font-poppins mb-4">
              Profile Information
            </h3>
            <div className="mb-4">
              <button
                type="button"
                onClick={() => handleSelectAll(true)}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 mr-2"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => handleSelectAll(false)}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
              >
                Deselect All
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Authorized Vehicle Type
                </label>
                <select
                  name="Profile.AuthorizedVehicleType"
                  value={formData.Profile.AuthorizedVehicleType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                >
                  <option value="">Select Vehicle Type</option>
                  {authorizedVehicleType.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  License Type
                </label>
                <select
                  name="Profile.LicenseType"
                  value={formData.Profile.LicenseType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                >
                  <option value="">Select License Type</option>
                  {licenseTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  License Expiry Date
                </label>
                <input
                  type="date"
                  name="Profile.LicenseExpDate"
                  value={formData.Profile.LicenseExpDate}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Years of Experience
                </label>
                <input
                  type="number"
                  name="Profile.YearsOfExperience"
                  min={0}
                  value={formData.Profile.YearsOfExperience}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Profile Image URL
                </label>
                <input
                  type="text"
                  name="Profile.ProfileImageUrl"
                  value={formData.Profile.ProfileImageUrl}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Address
                </label>
                <input
                  type="text"
                  name="Profile.Address"
                  value={formData.Profile.Address}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">City</label>
                <input
                  type="text"
                  name="Profile.City"
                  value={formData.Profile.City}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Country
                </label>
                <select
                  name="Profile.Country"
                  value={formData.Profile.Country}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                >
                  <option value="">Select Country</option>
                  {countries.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Compliance Tags
                </label>
                <div className="flex flex-wrap gap-2">
                  {complianceTags.map((tag) => (
                    <label key={tag} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedTags.includes(tag)}
                        onChange={() => handleTagSelect(tag)}
                        className="mr-1"
                      />
                      {tag}
                    </label>
                  ))}
                </div>
              </div>
              <div className="col-span-1 md:col-span-2 flex space-x-4">
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    Has Professional Driving Permit
                  </label>
                  <input
                    type="checkbox"
                    name="Profile.HasProfessionalDrivingPermit"
                    checked={formData.Profile.HasProfessionalDrivingPermit}
                    onChange={handleChange}
                    className="mr-2"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    PRDP Expiry Date
                  </label>
                  <input
                    type="date"
                    name="Profile.PrdpExpiryDate"
                    value={formData.Profile.PrdpExpiryDate}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                    style={{ borderColor: "#4338CA" }}
                  />
                </div>
              </div>
              <div className="col-span-1 md:col-span-2 flex space-x-4">
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    Medical Fitness Passed
                  </label>
                  <input
                    type="checkbox"
                    name="Profile.MedicalFitnessPassed"
                    checked={formData.Profile.MedicalFitnessPassed}
                    onChange={handleChange}
                    className="mr-2"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    Medical Fitness Expiry Date
                  </label>
                  <input
                    type="date"
                    name="Profile.MedicalFitnessExpiryDate"
                    value={formData.Profile.MedicalFitnessExpiryDate}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                    style={{ borderColor: "#4338CA" }}
                  />
                </div>
              </div>
              <div className="col-span-1 md:col-span-2 flex space-x-4">
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    Eye Test Passed
                  </label>
                  <input
                    type="checkbox"
                    name="Profile.EyeTestPassed"
                    checked={formData.Profile.EyeTestPassed}
                    onChange={handleChange}
                    className="mr-2"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    Eye Test Date
                  </label>
                  <input
                    type="date"
                    name="Profile.EyeTestDate"
                    value={formData.Profile.EyeTestDate}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                    style={{ borderColor: "#4338CA" }}
                  />
                </div>
              </div>
              <div className="col-span-1 md:col-span-2 flex space-x-4">
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    Drug and Alcohol Test Current
                  </label>
                  <input
                    type="checkbox"
                    name="Profile.DrugAndAlcoholTestCurrent"
                    checked={formData.Profile.DrugAndAlcoholTestCurrent}
                    onChange={handleChange}
                    className="mr-2"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    Drug Test Expiry Date
                  </label>
                  <input
                    type="date"
                    name="Profile.DrugTestExpiryDate"
                    value={formData.Profile.DrugTestExpiryDate}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                    style={{ borderColor: "#4338CA" }}
                  />
                </div>
              </div>
              <div className="col-span-1 md:col-span-2 flex space-x-4">
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    Safety Training Completed
                  </label>
                  <input
                    type="checkbox"
                    name="Profile.SafetyTrainingCompleted"
                    checked={formData.Profile.SafetyTrainingCompleted}
                    onChange={handleChange}
                    className="mr-2"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    Safety Training Date
                  </label>
                  <input
                    type="date"
                    name="Profile.SafetyTrainingDate"
                    value={formData.Profile.SafetyTrainingDate}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                    style={{ borderColor: "#4338CA" }}
                  />
                </div>
              </div>
              <div className="col-span-1 md:col-span-2 flex space-x-4">
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    Has Certificate of Competence
                  </label>
                  <input
                    type="checkbox"
                    name="Profile.HasCertificateOfCompetence"
                    checked={formData.Profile.HasCertificateOfCompetence}
                    onChange={handleChange}
                    className="mr-2"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    Competence Certificate Expiry
                  </label>
                  <input
                    type="date"
                    name="Profile.CompetenceCertificateExpiry"
                    value={formData.Profile.CompetenceCertificateExpiry}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                    style={{ borderColor: "#4338CA" }}
                  />
                </div>
              </div>
              <div className="col-span-1 md:col-span-2 flex space-x-4">
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    Has Machine Certifications
                  </label>
                  <input
                    type="checkbox"
                    name="Profile.HasMachineCertifications"
                    checked={formData.Profile.HasMachineCertifications}
                    onChange={handleChange}
                    className="mr-2"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    Year Acquired
                  </label>
                  <input
                    type="date"
                    name="Profile.YearAquired"
                    value={formData.Profile.YearAquired}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                    style={{ borderColor: "#4338CA" }}
                  />
                </div>
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Background Check Clear
                </label>
                <input
                  type="checkbox"
                  name="Profile.BackgroundCheckClear"
                  checked={formData.Profile.BackgroundCheckClear}
                  onChange={handleChange}
                  className="mr-2"
                />
              </div>
              <div className="col-span-1 md:col-span-2 flex space-x-4">
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    PPE Training Completed
                  </label>
                  <input
                    type="checkbox"
                    name="Profile.PPETrainingCompleted"
                    checked={formData.Profile.PPETrainingCompleted}
                    onChange={handleChange}
                    className="mr-2"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm mb-1">
                    PPE Training Date
                  </label>
                  <input
                    type="date"
                    name="Profile.PPETrainingDate"
                    value={formData.Profile.PPETrainingDate}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                    style={{ borderColor: "#4338CA" }}
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-[#4338CA] to-[#EC3D24] text-white font-semibold py-2 rounded-lg hover:shadow-lg transition duration-300"
          >
            Add User
          </button>
        </form>
      </div>
    </div>
  );
}
