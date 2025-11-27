import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import {
  handleError,
  handleSuccess,
  handleDelete,
} from "../components/Common/SwalAlert";
import SidebarNavigationSlimDemo from "../components/Common/SidebarNavigationSlimDemo";
import { Badge } from "../components/ui/badge";
import {
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";

export default function UserList() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [totalUsersCount, setTotalUsersCount] = useState(0);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchId, setSearchId] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [includeInactive]);

  useEffect(() => {
    filterUsers();
  }, [users, searchId, roleFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(
        `/Users/get-AllUsers?includeInactive=${includeInactive}`,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        const currentUserEmail = sessionStorage.getItem("email");
        const allUsers = response.data.users || [];
        const currentUser = allUsers.find(
          (user) => user.email === currentUserEmail
        );
        setCurrentUserId(currentUser ? currentUser.id : null);
        setUsers(allUsers);
        setTotalUsersCount(allUsers.length);
      } else {
        setError(response.data.message || "Failed to fetch users");
        handleError(response.data.message);
      }
    } catch {
      setError("Failed to connect to server");
      handleError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  const searchUserById = async (id) => {
    if (!id.trim()) return;

    setLoading(true);
    setError("");
    try {
      const response = await api.get(`/Users/get-UserById?id=${id}`, {
        withCredentials: true,
        validateStatus: () => true,
      });

      if (response.data.status) {
        setFilteredUsers([response.data.user]);
        handleSuccess("User found");
      } else {
        setError(response.data.message || "User not found");
        handleError(response.data.message);
        setFilteredUsers([]);
      }
    } catch {
      setError("Failed to connect to server");
      handleError("Failed to connect to server");
      setFilteredUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = users.filter((user) => user.id !== currentUserId);

    if (searchId.trim()) {
      filtered = filtered.filter((user) =>
        user.id?.toString().includes(searchId.trim())
      );
    }

    if (roleFilter) {
      filtered = filtered.filter(
        (user) => getRoleString(user.role) === roleFilter
      );
    }

    setFilteredUsers(filtered);
    setCurrentPage(1);
  };

  const handleSearch = () => {
    if (searchId.trim()) {
      searchUserById(searchId.trim());
    } else {
      filterUsers();
    }
  };

  const clearSearch = () => {
    setSearchId("");
    setRoleFilter("");
    filterUsers();
    setCurrentPage(1);
  };

  const handleIncludeInactiveChange = (e) => {
    setIncludeInactive(e.target.checked);
  };

  const getRoleString = (role) => {
    if (role === 0) return "admin";
    if (role === 1) return "driver";
    if (role === 2) return "manager";
    return "";
  };

  const getRoleBadgeVariant = (role) => {
    if (role === 0) return "admin";
    if (role === 1) return "driver";
    if (role === 2) return "manager";
    return "default";
  };

  const getRoleLabel = (role) => {
    if (role === 0) return "Admin";
    if (role === 1) return "Driver";
    if (role === 2) return "Manager";
    return "";
  };

  const handleDeleteUser = async (id) => {
    handleDelete().then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await api.delete(`/Users/soft-DeleteUser?id=${id}`, {
            withCredentials: true,
            validateStatus: () => true,
          });
          if (response.data.status) {
            handleSuccess("User has been deleted.");
            fetchUsers();
          } else {
            handleError(response.data.message || "User deletion failed");
          }
        } catch {
          handleError("Failed to connect to server");
        }
      }
    });
  };

  if (loading && users.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-200 via-indigo-100 to-indigo-200">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-indigo-600 border-t-red-600 mx-auto"></div>
            <div className="absolute inset-0 rounded-full blur-xl bg-indigo-300/30 animate-pulse"></div>
          </div>
          <p className="mt-6 text-lg font-medium text-gray-700">
            Loading users...
          </p>
        </div>
      </div>
    );
  }

  const storedRole = sessionStorage.getItem("role");

  const totalPages = Math.ceil(filteredUsers.length / pageSize);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      <div className="m-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-2 font-poppins">
            User Management
          </h1>
          <p className="text-blue-950 font-poppins">
            Manage and monitor all users in the system
          </p>
          {/* Legend */}
          <div className="mt-4 flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <span className="text-sm text-gray-700 font-poppins">Active</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500"></div>
              <span className="text-sm text-gray-700 font-poppins">
                Inactive
              </span>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 backdrop-blur-sm">
            <p className="text-sm text-destructive font-medium">{error}</p>
          </div>
        )}

        {/* Filters Card */}
        <div className="mb-6 p-6 rounded-2xl bg-gray-50 backdrop-blur-xl shadow-lg shadow-indigo-950">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="h-5 w-5 text-blue-950" />
            <h2 className="text-lg font-semibold text-blue-950 font-poppins">
              Filters & Search
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search by ID */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80 font-poppins">
                Search by ID
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="Enter User ID"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm font-poppins"
                />
              </div>
            </div>

            {/* Filter by Role */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80 font-poppins">
                Filter by Role
              </label>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm appearance-none cursor-pointer font-poppins"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                  backgroundPosition: "right 0.5rem center",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "1.5em 1.5em",
                }}
              >
                <option value="">All Roles</option>
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
                <option value="driver">Driver</option>
              </select>
            </div>

            {/* Include Inactive */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80 block font-poppins">
                Options
              </label>
              <label className="flex items-center gap-3 px-4 py-2.5 rounded-lg  bg-[#4338CA]/10 border border-[#4338CA] hover:border-b-fuchsia-900/50 transition-colors cursor-pointer">
                <input
                  type="checkbox"
                  id="includeInactive"
                  checked={includeInactive}
                  onChange={handleIncludeInactiveChange}
                  className="w-4 h-4 rounded-2xl border-[#4338CA] text-primary focus:ring-2 focus:ring-indigo-500 cursor-pointer "
                />
                <span className="text-sm text-foreground font-poppins">
                  Include Inactive
                </span>
              </label>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80 block font-poppins">
                Actions
              </label>
              <div className="flex gap-2">
                <button
                  onClick={handleSearch}
                  className="flex-1 px-4 py-2.5 rounded-3xl bg-gradient-to-br from-[#291be9] to-[#020483] text-gray-100 hover:shadow-lg hover:scale-105 active:scale-100 transition-all duration-200 flex items-center justify-center gap-2 font-poppins"
                >
                  <Search className="h-4 w-4 text-white" />
                  Search
                </button>
                <button
                  onClick={clearSearch}
                  className="px-4 py-2.5 rounded-full bg-gradient-to-br from-[#291be9] to-[#020483] text-gray-100 hover:bg-blue-300 transition-all duration-200 flex items-center justify-center font-poppins"
                  title="Clear filters"
                >
                  <X className="h-5 w-5" />
                </button>
                <button
                  onClick={fetchUsers}
                  className="px-4 py-2.5 rounded-full bg-gradient-to-br from-[#291be9] to-[#020483] text-gray-100 hover:bg-blue-300 transition-all duration-200 flex items-center justify-center "
                  title="Refresh"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Users Table Card */}
        <div className="rounded-2xl bg-gray-50 border-b-[#020483] border shadow-2xl shadow-indigo-950 overflow-hidden">
          <table className="min-w-full divide-y divide-border/50">
            <thead>
              <tr className="bg-gradient-to-br from-[#291be9] to-[#020483] font-poppins text-gray-50">
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                  Surname
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider hidden lg:table-cell">
                  Phone
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider hidden xl:table-cell">
                  Gender
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider hidden xl:table-cell">
                  ID Number
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                        <Search className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <p className="text-muted-foreground font-medium">
                        {loading ? "Loading..." : "No users found"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-muted/30 transition-colors duration-150"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-sans font-medium text-foreground ">
                        {user.id}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-2 h-2 rounded-full ${
                            user.isActived ? "bg-green-500" : "bg-red-500"
                          }`}
                          title={user.isActived ? "Active" : "Inactive"}
                        ></div>
                        <span className="text-sm font-poppins text-foreground">
                          {user.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-foreground/80 font-poppins">
                        {user.surname}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-foreground/80 font-poppins">
                        {user.email}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap hidden lg:table-cell">
                      <span className="text-sm text-foreground/80 font-poppins">
                        {user.phoneNumber}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-poppins">
                      <Badge variant={getRoleBadgeVariant(user.role)}>
                        {getRoleLabel(user.role)}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap hidden xl:table-cell">
                      <span className="text-sm text-foreground/80 font-poppins">
                        {user.sex}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap hidden xl:table-cell">
                      <span className="text-sm font-mono text-foreground/80 font-poppins">
                        {user.iD_Number}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => navigate(`/profile/${user.id}`)}
                          className="p-2 rounded-lg bg-success/10 text-success hover:bg-success/20 transition-all duration-200 hover:scale-110 active:scale-95"
                          title="View Profile"
                        >
                          <Eye className="h-4 w-4 text-[#EC3D24]" />
                        </button>
                        <button
                          onClick={() => navigate(`/admin/edituser/${user.id}`)}
                          className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-all duration-200 hover:scale-110 active:scale-95"
                          title="Edit User"
                        >
                          <Edit className="h-4 w-4 text-[#4338CA]" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-2 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-all duration-200 hover:scale-110 active:scale-95"
                          title="Delete User"
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 bg-muted/30 border-t border-border/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <p className="text-sm text-muted-foreground text-blue-950 font-semibold">
            Showing {paginatedUsers.length} of {filteredUsers.length} users
            (Total: {totalUsersCount})
          </p>
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}
