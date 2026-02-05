import {
  CHeader,
  CContainer,
  CHeaderToggler,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
  CButton
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilMenu, cilUser, cilAccountLogout } from "@coreui/icons";
import { useNavigate } from "react-router-dom";

const Header = ({ sidebarVisible, setSidebarVisible }) => {
  const navigate = useNavigate();

  /* ========= SAFE READ SESSION ========= */
  let auth = null;
  try {
    const stored = localStorage.getItem("auth");
    if (stored) auth = JSON.parse(stored);
  } catch {
    auth = null;
  }

  const isLoggedIn = auth?.isLoggedIn === true;

  /* ========= NAME HANDLING ========= */
  const displayName =
    auth?.displayName ||
    `${auth?.firstName || ""} ${auth?.lastName || ""}`.trim() ||
    auth?.organizationName ||
    "User";

  /* ========= INITIALS ========= */
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  /* ========= LOGOUT ========= */
  const handleLogout = () => {
    localStorage.clear();
    navigate("/login", { replace: true });
  };

  return (
    <CHeader className="header">
      <CContainer fluid className="d-flex align-items-center">

        {/* Sidebar Toggle */}
        <CHeaderToggler onClick={() => setSidebarVisible(!sidebarVisible)}>
          <CIcon icon={cilMenu} size="lg" />
        </CHeaderToggler>

        {/* Right Section */}
        <div className="ms-auto">
          {isLoggedIn ? (
            <CDropdown alignment="end">

              <CDropdownToggle className="profile-toggle">
                <div className="profile-avatar">
                  {initials || "U"}
                </div>
              </CDropdownToggle>

              <CDropdownMenu>
                <CDropdownItem onClick={() => navigate("/profile")}>
                  <CIcon icon={cilUser} className="me-2" />
                  Profile
                </CDropdownItem>

                <CDropdownItem onClick={handleLogout}>
                  <CIcon icon={cilAccountLogout} className="me-2" />
                  Logout
                </CDropdownItem>
              </CDropdownMenu>

            </CDropdown>
          ) : (
            <CButton color="primary" onClick={() => navigate("/login")}>
              Login
            </CButton>
          )}
        </div>

      </CContainer>
    </CHeader>
  );
};

export default Header;
