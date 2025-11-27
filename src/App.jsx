import Home from "./pages/home.jsx";
import Login from "./pages/login.jsx";
import ManagerDashboard from "./pages/managerDashboard.jsx";
//import DriverDashboard from "./pages/driverDashboard.jsx";
import ChangePassword from "./pages/changePassword.jsx";
import VerifyOtp from "./pages/verifyOtp.jsx";
import ForgotPassword from "./pages/forgotPassword.jsx";
import ResetPassword from "./pages/resetPassword.jsx";
import SidebarTest from "./pages/sidebar-test.jsx";
import MiningFuelDashboard from "./components/Dashboard/MiningFuelDashboard.jsx";
import AddUser from "./pages/addUser.jsx";
import EditUser from "./pages/editUser.jsx";
import EditProfile from "./pages/editProfile.jsx";
import UserList from "./pages/UserList.jsx";
import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/Common/Protected.jsx";
import Unauthorized from "./components/Common/unauthorized.jsx";
import AddVehicle from "./pages/addVehicle.jsx";
import VehicleList from "./pages/VehicleList.jsx";
import EditVehicle from "./pages/editVehicle.jsx";
import AssignTripForm from "./components/Cards/AssignTripForm.jsx";
import Profile from "./components/Profile.jsx";
import MyProfile from "./pages/MyProfile.jsx";
import ViewVehicle from "./pages/ViewVehicle.jsx";
import ManagerProfile from "./components/Common/TheftAlerts.jsx";
import ViewVehicleList from "./components/Common/ViewVehicleList.jsx";
import RefuelReport from "./components/Common/RefuelReport.jsx";
import RegisterTransponderForm from "./pages/registerTransponder.jsx";
import TransponderList from "./pages/TransponderList.jsx";
import TankList from "./pages/TankList.jsx";
import AddTank from "./pages/AddTank.jsx";
import EditTank from "./pages/EditTank.jsx";
import ViewTank from "./pages/ViewTank.jsx";
import TheftAlerts from "./components/Common/TheftAlerts.jsx";
import VehicleAssignment from "./pages/VehicleAssignment.jsx";
import AssignDriversToManager from "./components/Cards/AssignDriversToManager.jsx";
import ManagerTankList from "./pages/ManagerTankList.jsx";
import ManagerTransponderList from "./pages/ManagerTransponderList.jsx";
//Driver Imports
import DriverDashboard from "./pages/driverDashboard.jsx";
import RefuelPage from "./pages/LogRefuel.jsx";
import { IncidentPage } from "./pages/LogIncident.jsx";
import DriverList from "./pages/DriverList.jsx";
import { DriverHistory } from "./pages/DriverHistory.jsx";
import DriverTripList from "./pages/DriverTripList.jsx";
import { DriverTripHistory } from "./pages/DriverTripHistory.jsx";
import { DriverAssignedHistory } from "./pages/DriverAssignedHistory.jsx";
import { DriverLogRefuelHistory } from "./pages/DriverLogRefuleHistory.jsx";
import TankTelemetry from "./pages/TankTelemetry.jsx";
import NotificationsPage from "./pages/Notifications.jsx";
import IncidentReport from "./components/Common/IncidentReport.jsx";
import UnderDevelopment from "./components/Common/ComingSoon.jsx";
function App() {
  return (
    <>
      <Routes>
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route
          path="/profile/:id"
          element={
            <ProtectedRoute
              allowedRoles={["user", "admin", "manager", "driver"]}
            >
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route path="/myprofile" element={<MyProfile />} />
        <Route
          path="/sidebar-test"
          element={
            <ProtectedRoute
              allowedRoles={["user", "admin", "manager", "driver"]}
            >
              <SidebarTest />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admindashboard"
          element={
            <ProtectedRoute allowedRoles={["user", "admin"]}>
              <MiningFuelDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/adduser"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AddUser />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <UserList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/edituser/:id"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <EditUser />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/editProfile/:id"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <EditProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/addvehicles"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AddVehicle />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/vehicles"
          element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <VehicleList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/editvehicle/:vin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <EditVehicle />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vehicle/:vin"
          element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <ViewVehicle />
            </ProtectedRoute>
          }
        />
        <Route
          path="/userlist"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <UserList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/managerdashboard"
          element={
            <ProtectedRoute allowedRoles={["manager"]}>
              <ManagerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/notifications"
          element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <NotificationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/register-transponder"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <RegisterTransponderForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/transponderList"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <TransponderList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tanks"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <TankList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-tank"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AddTank />
            </ProtectedRoute>
          }
        />
        <Route
          path="/edit-tank/:tankId"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <EditTank />
            </ProtectedRoute>
          }
        />
        <Route
          path="/view-tank/:tankId"
          element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <ViewTank />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assigntripform"
          element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <AssignTripForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/viewvehiclelist"
          element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <ViewVehicleList />
            </ProtectedRoute>
          }
        />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/tanktelemetry" element={<TankTelemetry />} />
        <Route path="/underdevelopment" element={<UnderDevelopment />} />

        {/*manager routes*/}
        <Route
          path="/incidentreport"
          element={
            <ProtectedRoute allowedRoles={["manager"]}>
              <IncidentReport />
            </ProtectedRoute>
          }
        />
        <Route
          path="/managerprofile"
          element={
            <ProtectedRoute allowedRoles={["manager"]}>
              <ManagerProfile />
            </ProtectedRoute>
          }
        />
        <Route path="/drivertriplist" element={<DriverTripList />} />
        <Route
          path="/refuelreport"
          element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <RefuelReport />
            </ProtectedRoute>
          }
        />
        <Route
          path="/driverlist"
          element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <DriverList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/fleet/vehicleassignment"
          element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <VehicleAssignment />
            </ProtectedRoute>
          }
        />
        <Route
          path="/managertanklist"
          element={
            <ProtectedRoute allowedRoles={["manager"]}>
              <ManagerTankList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/managertransponderlist"
          element={
            <ProtectedRoute allowedRoles={["manager", "admin"]}>
              <ManagerTransponderList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/theftalerts"
          element={
            <ProtectedRoute allowedRoles={["manager"]}>
              <TheftAlerts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/assign-drivers-to-manager"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AssignDriversToManager />
            </ProtectedRoute>
          }
        />
        <Route
          path="/side"
          element={
            <ProtectedRoute
              allowedRoles={["user", "admin", "manager", "driver"]}
            >
              <SidebarTest />
            </ProtectedRoute>
          }
        />
        <Route
          path="/driverDashboard"
          element={
            <ProtectedRoute allowedRoles={["driver"]}>
              <DriverDashboard />
            </ProtectedRoute>
          }
        />
        {/*Driver Routes */}
        <Route
          path="/driver/dashboard"
          element={
            <ProtectedRoute allowedRoles={["driver"]}>
              <DriverDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/driver/refuel"
          element={
            <ProtectedRoute allowedRoles={["driver"]}>
              <RefuelPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/driver/trips"
          element={
            <ProtectedRoute allowedRoles={["driver"]}>
              <DriverTripList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/driver/history"
          element={
            <ProtectedRoute allowedRoles={["driver"]}>
              <DriverHistory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/driver/trip-history"
          element={
            <ProtectedRoute allowedRoles={["driver"]}>
              <DriverTripHistory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/driver/assigned-vehicles"
          element={
            <ProtectedRoute allowedRoles={["driver"]}>
              <DriverAssignedHistory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/driver/incident"
          element={
            <ProtectedRoute allowedRoles={["driver"]}>
              <IncidentPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/driver/fuel-logs"
          element={
            <ProtectedRoute allowedRoles={["driver"]}>
              <DriverLogRefuelHistory />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;
