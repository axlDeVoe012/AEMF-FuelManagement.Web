import { useState, useEffect, useRef } from 'react';
//PRODUCTION READY: Using real hooks. Ensure 'react-router-dom' is installed.
import { useLocation, useNavigate } from 'react-router-dom'; 

// --- Session Storage Management ---
const USER_ROLE_KEY = 'role';
const getDefaultRole = () => sessionStorage.getItem(USER_ROLE_KEY);
const clearUserRole = () => sessionStorage.removeItem(USER_ROLE_KEY);

// --- Custom Hook ---
export function useSidebarLogic(sidebarConfig, footerItems) {
    //USING REAL ROUTER HOOKS
    const location = useLocation(); 
    const navigate = useNavigate();
    
    // Core States
    const [userRole, setUserRole] = useState(getDefaultRole());
    const [activeMasterId, setActiveMasterId] = useState("dashboard"); 
    const [isContentOpen, setIsContentOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const contentSidebarRef = useRef(null);

    // Get the current set of navigation items based on the user's role
    const masterNavItems = sidebarConfig[userRole] || sidebarConfig.admin;
    
    // Combine all navigation items for easier lookup (Note: masterNavItems is a dependency now)
    const allItems = [...masterNavItems, ...footerItems];
    const activeMasterItem = allItems.find(item => item.id === activeMasterId);

    // --- Effects ---

    // 1. Handle Role Updates (Ensuring state matches session storage)
    useEffect(() => {
        const roleInSession = getDefaultRole();
        if (userRole !== roleInSession) {
            setUserRole(roleInSession);
        }
    });

    // 2. Handle Resize (Responsiveness)
    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // 3. Handle Initial/Current Path Activation
    useEffect(() => {
        const currentPath = location.pathname;
        let matchingMasterId = "dashboard"; // Default

        // 1. Find the master item corresponding to the current path
        const matchingMaster = allItems.find(item => 
            item.href === currentPath || 
            item.items?.some(sub => sub.href === currentPath)
        );

        if (matchingMaster) {
            matchingMasterId = matchingMaster.id;
        }

        // 2. Set the active ID and determine if the content pane should be open
        setActiveMasterId(matchingMasterId);
        
        const masterItem = allItems.find(item => item.id === matchingMasterId);
        
        // Open content pane if the active item has sub-items and we are on desktop
        const shouldOpenContent = masterItem && masterItem.items && !isMobile;
        setIsContentOpen(shouldOpenContent);
        
    }, [location.pathname, userRole, isMobile, ...masterNavItems]); // Added masterNavItems as dependency to react to role change


    // 4. Handle Click Outside (Mobile Overlay Dismissal)
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isMobile && isContentOpen) {
                const rail = document.querySelector(`aside.w-20`);
                
                if (
                    contentSidebarRef.current && 
                    !contentSidebarRef.current.contains(event.target) &&
                    rail &&
                    !rail.contains(event.target)
                ) {
                    setIsContentOpen(false);
                }
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isMobile, isContentOpen]);

    // --- Handlers ---

    const handleMasterClick = (item) => {
        const newId = item.id;

        if (item.standalone || !item.items) {
            
            if (item.isLogout) {
                 clearUserRole(); // Logout: Clear session role
            } 
            
            if (item.href) {
                navigate(item.href); // Navigate using useNavigate
            }
            
            if (isMobile) setIsContentOpen(false);
            return;
        }
        
        // Two-pane logic (Master-Detail)
        setActiveMasterId(newId);
        
        if (isMobile) {
            setIsContentOpen(true); 
        } else {
            // Desktop: Toggle the content pane if the same master item is clicked, otherwise open it
            setIsContentOpen(newId === activeMasterId ? !isContentOpen : true);
        }
    };

    const handleDetailClick = (link) => {
        navigate(link); // Navigate using useNavigate
        if (isMobile) setIsContentOpen(false);
    };
    
    // Helper for Detail Pane Header
    const getDetailTitle = (id, item) => {
        if (item?.label) return item.label;
        return (id.charAt(0).toUpperCase() + id.slice(1)).replace('-', ' ');
    };

    return {
        userRole,
        activeMasterId,
        isContentOpen,
        isMobile,
        contentSidebarRef,
        location,
        masterNavItems, 
        handleMasterClick,
        handleDetailClick,
        setIsContentOpen,
        activeMasterItem,
        getDetailTitle,
    };
}