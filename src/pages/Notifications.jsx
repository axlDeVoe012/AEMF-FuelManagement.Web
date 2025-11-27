import React, { useState, useEffect, useMemo } from "react";
import { Bell, Archive, Inbox, Check, CheckCheck, ArrowLeft } from "lucide-react";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";
import api from "../api/axios";
import NotificationCard from "../components/Cards/NotificationCard";
import TheftAlerts from "../components/Common/TheftAlerts"; // Import the TheftAlerts component

// Helper functions to replace date-fns
const isToday = (someDate) => {
    const today = new Date();
    return someDate.getDate() === today.getDate() &&
        someDate.getMonth() === today.getMonth() &&
        someDate.getFullYear() === today.getFullYear();
};

const isYesterday = (someDate) => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return someDate.getDate() === yesterday.getDate() &&
        someDate.getMonth() === yesterday.getMonth() &&
        someDate.getFullYear() === yesterday.getFullYear();
};


const groupNotificationsByDate = (notifications) => {
    return notifications.reduce((acc, notification) => {
        const date = new Date(notification.dateSent);
        let group;
        if (isToday(date)) {
            group = 'Today';
        } else if (isYesterday(date)) {
            group = 'Yesterday';
        } else {
            group = 'Older';
        }

        if (!acc[group]) {
            acc[group] = [];
        }
        acc[group].push(notification);
        return acc;
    }, {});
};


const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("all"); 
  const [selectedNotification, setSelectedNotification] = useState(null); // State for the detail view

  const storedRole = sessionStorage.getItem("role") || "manager";

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const endpoint = activeTab === "unread" ? "/notifications/unread" : "/notifications";
      const response = await api.get(endpoint);
      
      if (activeTab === 'unread') {
          setNotifications(response.data.notifications);
      } else {
          setNotifications(response.data);
      }
      setError(null);
    } catch (err) {
      console.error("Error fetching notifications:", err);
      setError("Failed to load notifications. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [activeTab]);

  const handleMarkAsRead = async (notificationId) => {
    try {
      await api.put(`/notifications/${notificationId}/read`);
      fetchNotifications(); // Refetch to get the latest state
    } catch (err) {
      console.error("Error marking notification as read:", err);
    }
  };

  const handleMarkAllAsRead = async () => {
    const unreadIds = notifications
      .filter(n => n.status.toLowerCase() === 'unread')
      .map(n => n.notificationID);

    setNotifications(prev =>
      prev.map(n => ({ ...n, status: 'Read' }))
    );

    try {
      await Promise.all(
        unreadIds.map(id => api.put(`/notifications/${id}/read`))
      );
      fetchNotifications();
    } catch (err) {
      console.error("Error marking all notifications as read:", err);
    }
  };

  const handleNotificationClick = (notification) => {
    if ((notification.triggerType?.toLowerCase() || "").includes("theft")) {
      setSelectedNotification(notification);
    }
    // For other notification types, you could add navigation here if needed
  };

  const sortedNotifications = useMemo(() => {
    return [...notifications].sort((a, b) => new Date(b.dateSent) - new Date(a.dateSent));
  }, [notifications]);

  const groupedNotifications = useMemo(() => {
      return groupNotificationsByDate(sortedNotifications);
  }, [sortedNotifications]);


  const TabButton = ({ label, value, icon: Icon, count }) => (
    <button
      onClick={() => setActiveTab(value)}
      className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-200 w-full justify-center ${
        activeTab === value
          ? "bg-indigo-600 text-white shadow-md"
          : "text-gray-600 hover:bg-gray-100"
      }`}
    >
      <Icon size={16} />
      <span>{label}</span>
      {count > 0 && <span className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full ${activeTab === value ? 'bg-white text-indigo-600' : 'bg-gray-200 text-gray-700'}`}>{count}</span>}
    </button>
  );
  
  const unreadCount = useMemo(() => notifications.filter(n => n.status.toLowerCase() === 'unread').length, [notifications]);
  const allCount = useMemo(() => notifications.length, [notifications]);


  // Logic to render the detail view or the list view
  const renderContent = () => {
    if (selectedNotification) {
      const alertData = {
        type: selectedNotification.triggerType,
        severity: selectedNotification.severity,
        timestamp: new Date(selectedNotification.dateSent).toLocaleString(),
        source: selectedNotification.source || 'N/A',
        message: selectedNotification.message,
        metadata: selectedNotification.metadata
      };

      return (
        <div>
            <button 
                onClick={() => setSelectedNotification(null)}
                className="flex items-center gap-2 px-4 py-2 mb-6 text-sm font-semibold rounded-lg transition-colors duration-200 bg-white border text-gray-600 hover:bg-gray-100 shadow-sm"
            >
                <ArrowLeft size={16} />
                Back to All Notifications
            </button>
            <TheftAlerts alert={alertData} />
        </div>
      );
    }

    return (
      <div>
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg">
                    <Bell className="h-8 w-8 text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Notifications</h1>
                    <p className="text-gray-600 mt-1">
                        You have <span className="font-bold text-indigo-600">{unreadCount}</span> unread messages.
                    </p>
                </div>
            </div>
            {unreadCount > 0 && (
                <button 
                    onClick={handleMarkAllAsRead}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-200 bg-white border text-gray-600 hover:bg-gray-100 shadow-sm"
                >
                    <CheckCheck size={16}/>
                    Mark all as read
                </button>
            )}
        </div>
        
        {/* Tabs */}
        <div className="grid grid-cols-2 items-center gap-2 p-1.5 bg-white rounded-xl border border-gray-200/80 mb-8 shadow-sm">
           <TabButton label="All" value="all" icon={Inbox} count={allCount} />
           <TabButton label="Unread" value="unread" icon={Bell} count={unreadCount} />
        </div>


        {/* Content */}
        <div className="space-y-8">
          {loading ? (
            <div className="text-center py-10"><p className="text-gray-500">Loading...</p></div>
          ) : error ? (
            <div className="bg-red-50 text-red-700 p-4 rounded-lg">{error}</div>
          ) : Object.keys(groupedNotifications).length > 0 ? (
              Object.entries(groupedNotifications).map(([group, list]) => (
                  <section key={group}>
                      <h2 className="text-sm font-semibold text-gray-500 uppercase pb-2 mb-4 border-b-2">{group}</h2>
                      <div className="space-y-4">
                          {list.map(notification => (
                              <NotificationCard
                                  key={notification.notificationID}
                                  notification={notification}
                                  onMarkAsRead={handleMarkAsRead}
                                  onNotificationClick={handleNotificationClick}
                              />
                          ))}
                      </div>
                  </section>
              ))
          ) : (
            <div className="text-center py-20 bg-white rounded-xl border border-gray-200/80">
               <Archive size={48} className="mx-auto text-gray-300" />
               <h3 className="mt-4 text-lg font-semibold text-gray-800">All caught up!</h3>
               <p className="mt-1 text-sm text-gray-500">There are no notifications to show.</p>
            </div>
          )}
        </div>
      </div>
    );
  };


  return (
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      <div className="p-4 md:p-6 lg:p-8 bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto">
          {renderContent()}
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
};

export default NotificationsPage;
