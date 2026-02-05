import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import logo from "../assets/GenPhase.png"

import {
  CButton, CCard, CCardBody, CCardGroup, CCol, CContainer,
  CForm, CFormInput, CInputGroup, CInputGroupText, CRow, CAlert,
  CModal, CModalHeader, CModalTitle, CModalBody, CModalFooter
} from "@coreui/react"

import CIcon from "@coreui/icons-react"
import { cilLockLocked, cilUser } from "@coreui/icons"

import { API } from "../api"
import { apptheme } from "../modules/candidate/views/theme/colors/apptheme"

import { FcGoogle } from "react-icons/fc"
import { useGoogleLogin } from "@react-oauth/google"
import axios from "axios"

const Login = () => {
  const navigate = useNavigate()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const [showForgot, setShowForgot] = useState(false)
  const [resetEmail, setResetEmail] = useState("")
  const [resetMsg, setResetMsg] = useState("")

  /* ===== STORE SESSION ===== */
  const storeSession = (user) => {

    console.log("LOGIN USER RESPONSE =", user)

    const sessionUser = {
      isLoggedIn: true,
      userId: user.user_id,   // important for profile
      role: user.role,
      email: user.email,
      firstName: user.first_name || "",
      lastName: user.last_name || "",
      organizationName: user.organization_name || "",
      displayName:
        user.role === "organization"
          ? user.organization_name
          : `${user.first_name || ""} ${user.last_name || ""}`
    }

    localStorage.setItem("auth", JSON.stringify(sessionUser))
    localStorage.setItem("role", user.role)
  }

  /* LOGIN */
  const handleLogin = async (e) => {
    e.preventDefault()
    setError("")

    if (!email.trim()) return setError("Email is required")
    if (!password.trim()) return setError("Password is required")

    try {
      setLoading(true)

      const res = await API.post("/login", { email, password })
      storeSession(res.data.user)

      navigate("/dashboard", { replace: true })

    } catch (err) {
      setError(err?.response?.data?.detail || "Login failed")
    } finally {
      setLoading(false)
    }
  }

  /* GOOGLE LOGIN */
  const googleLogin = useGoogleLogin({
    onSuccess: async (token) => {
      const userInfo = await axios.get(
        "https://www.googleapis.com/oauth2/v3/userinfo",
        { headers: { Authorization: `Bearer ${token.access_token}` } }
      )

      const res = await API.post("/google-login", { email: userInfo.data.email })
      storeSession(res.data.user)

      navigate("/dashboard", { replace: true })
    }
  })

  /* FORGOT PASSWORD */
  const handleForgot = async () => {
    const res = await API.post("/forgot-password", { email: resetEmail })
    setResetMsg(res.data.message)
  }

  return (
    <div className="min-vh-100 d-flex flex-row align-items-center"
      style={{ background: apptheme.gradients.authBg, position: "relative" }}>

      {/* ===== PLACEHOLDER COLOR FIX ===== */}
      <style>{`
        .form-control::placeholder {
          color: #374151 !important;
          opacity: 1 !important;
        }
        input::placeholder {
          color: #374151 !important;
          opacity: 1 !important;
        }

        /* remove coreui underline */
        h1::after, h2::after {
          display: none !important;
          content: none !important;
        }
      `}</style>

      {/* LOGO */}
      <div style={{ position: "absolute", top: 30, left: 40 }}>
        <img src={logo} alt="GenPhase" style={{ height: 95 }} />
      </div>

      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={8}>
            <CCardGroup>

              {/* LOGIN CARD */}
              <CCard className="p-4"
                style={{ ...apptheme.card.authLeft, width: "56%", marginTop: "60px" }}>
                <CCardBody>
                  <CForm onSubmit={handleLogin} noValidate>

                    <h1>Login</h1>
                    <p style={{ color: "#6b7280" }}>Sign in to your account</p>

                    {error && <CAlert color="danger">{error}</CAlert>}

                    <CInputGroup className="mb-3">
                      <CInputGroupText><CIcon icon={cilUser} /></CInputGroupText>
                      <CFormInput
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e)=>setEmail(e.target.value)}
                      />
                    </CInputGroup>

                    <CInputGroup className="mb-2">
                      <CInputGroupText><CIcon icon={cilLockLocked} /></CInputGroupText>
                      <CFormInput
                        type={showPassword ? "text":"password"}
                        placeholder="Password"
                        value={password}
                        onChange={(e)=>setPassword(e.target.value)}
                      />

                      <CButton
                        type="button"
                        style={{ background:"#2563eb", color:"#fff", border:"none" }}
                        onClick={()=>setShowPassword(!showPassword)}
                      >
                        {showPassword ? "Hide":"Show"}
                      </CButton>
                    </CInputGroup>

                    <div className="d-flex justify-content-between mb-3">
                      <CButton type="submit" color="primary" disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                      </CButton>

                      <span style={{ cursor:"pointer", color:"#2563eb" }}
                        onClick={()=>setShowForgot(true)}>
                        Forgot Password?
                      </span>
                    </div>

                    <div className="text-center my-2">OR</div>

                    <CButton color="light" className="w-100" onClick={()=>googleLogin()}>
                      <FcGoogle size={20}/> &nbsp; Sign in with Google
                    </CButton>

                  </CForm>
                </CCardBody>
              </CCard>

              {/* SIGNUP CARD */}
              <CCard className="py-5"
                style={{ width:"44%", ...apptheme.card.authRight, marginTop:"60px" }}>
                <CCardBody className="text-center">
                  <h2>Sign up</h2>
                  <p>Create a new account and get started.</p>
                  <CButton color="light" className="mt-3" onClick={()=>navigate("/signup")}>
                    Register Now!
                  </CButton>
                </CCardBody>
              </CCard>

            </CCardGroup>
          </CCol>
        </CRow>
      </CContainer>

      {/* FORGOT MODAL */}
      <CModal visible={showForgot} onClose={()=>setShowForgot(false)}>
        <CModalHeader><CModalTitle>Reset Password</CModalTitle></CModalHeader>
        <CModalBody>
          {resetMsg ? resetMsg :
            <CFormInput
              placeholder="Enter your email"
              value={resetEmail}
              onChange={(e)=>setResetEmail(e.target.value)}
            />
          }
        </CModalBody>
        <CModalFooter>
          {!resetMsg && <CButton onClick={handleForgot}>Send Link</CButton>}
          <CButton color="secondary" onClick={()=>setShowForgot(false)}>Close</CButton>
        </CModalFooter>
      </CModal>

    </div>
  )
}

export default Login
