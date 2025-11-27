import { sidebarConfig, footerItems } from "../../library/sidebarConfig";
import SidebarNavigationSlim from "./SidebarNavigationSlim";
import defaultAvatar from "../../assets/avatar.jpg";

export default function SidebarNavigationSlimDemo({ role, fixed = true, onCollapsedChange }) {
  const storedName = sessionStorage.getItem("name") || "System";
  const storedSurname = sessionStorage.getItem("surname") || "User";
  const storedEmail = sessionStorage.getItem("email") || "User@gmail.com";
  const rawAvatar = sessionStorage.getItem("userAvatar");

  const storedAvatar =
    rawAvatar && rawAvatar !== "undefined" ? rawAvatar : defaultAvatar;

  const profile = {
    name: `${storedName} ${storedSurname}`,
    email: storedEmail,
    avatar: storedAvatar,
  };

  console.log("User email:", profile.email);
  if (role) console.log("Role:", role);

  const items = sidebarConfig?.[role];

  return (
    <SidebarNavigationSlim
      items={items}
      footerItems={footerItems}
      profile={profile}
      fixed={fixed}
      onCollapsedChange={onCollapsedChange}
    />
  );
}
