import React, { useEffect, useState } from 'react'
import {
  CCard, CCardBody, CAvatar, CButton, CRow, CCol,
  CModal, CModalHeader, CModalTitle, CModalBody
} from '@coreui/react'
import { API } from './api'
import './Profile.css'

const Profile = () => {

  /* ================= AUTH ================= */
  const auth = JSON.parse(localStorage.getItem('auth'))
  const userId = auth?.userId

  /* ================= STATES (ALL HOOKS FIRST) ================= */
  const [user, setUser] = useState(null)
  const [name, setName] = useState('')
  const [isEditingName, setIsEditingName] = useState(false)

  const [avatar, setAvatar] = useState(null)
  const [showUploadModal, setShowUploadModal] = useState(false)

  /* ================= FETCH USER ================= */
  useEffect(() => {
    if (!userId) return

    API.get(`/users/${userId}`)
      .then((res) => {
        setUser(res.data)

        if (res.data.role === "organization")
          setName(res.data.organization_name || "")
        else
          setName(`${res.data.first_name || ""} ${res.data.last_name || ""}`)
      })
      .catch(() => alert('Failed to load profile'))

  }, [userId])

  /* ================= SAVE NAME ================= */
  const handleSaveName = async () => {
    try {
      if (user.role === "organization") {
        const res = await API.post(`/users/${userId}`, {
          organization_name: name
        })
        setUser(res.data)
      }
      else {
        const [first_name, ...rest] = name.trim().split(' ')
        const last_name = rest.join(' ')

        const res = await API.post(`/users/${userId}`, {
          first_name,
          last_name,
        })
        setUser(res.data)
      }

      setIsEditingName(false)

    } catch {
      alert('Failed to update name')
    }
  }

  /* ================= AVATAR ================= */
  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setAvatar(url)
      setShowUploadModal(false)
    }
  }

  /* ================= LOADING SCREEN ================= */
  if (!user)
    return <p className="text-center mt-5">Loading profile...</p>

  /* ================= SAFE INITIALS ================= */
  let initials = "U"

  if (user.role === "organization") {
    initials = (user.organization_name?.[0] || "O").toUpperCase()
  } else {
    const f = user.first_name?.[0] || ""
    const l = user.last_name?.[0] || ""
    initials = (f + l || "U").toUpperCase()
  }

  return (
    <CRow className="justify-content-center">
      <CCol md={8} lg={6}>
        <CCard className="shadow-sm">
          <CCardBody>

            {/* AVATAR */}
            <div className="text-center mb-4">
              <CAvatar size="xl" src={avatar} color="secondary">
                {!avatar && initials}
              </CAvatar>

              <div className="mt-2">
                <CButton size="sm" color="light" onClick={() => setShowUploadModal(true)}>
                  Upload
                </CButton>
              </div>
            </div>

            {/* NAME / ORG */}
            <div className="profile-row">
              <span className="label">
                {user.role === "organization" ? "Organization" : "Name"}
              </span>

              {isEditingName ? (
                <input
                  className="form-control form-control-sm"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              ) : (
                <span className="value">{name}</span>
              )}

              {isEditingName ? (
                <div>
                  <CButton size="sm" color="primary" className="me-2" onClick={handleSaveName}>
                    Save
                  </CButton>
                  <CButton size="sm" color="secondary" variant="outline" onClick={() => setIsEditingName(false)}>
                    Cancel
                  </CButton>
                </div>
              ) : (
                <CButton size="sm" color="link" onClick={() => setIsEditingName(true)}>
                  Edit
                </CButton>
              )}
            </div>

            {/* EMAIL */}
            <div className="profile-row">
              <span className="label">Email</span>
              <span className="value">{user.email}</span>
            </div>

            {/* ROLE */}
            <div className="profile-row">
              <span className="label">Role</span>
              <span className="value">{user.role}</span>
            </div>

            <hr />

            {/* LOGOUT */}
            <div className="mt-3">
              <CButton
                color="danger"
                variant="outline"
                onClick={() => {
                  localStorage.clear()
                  window.location.href = '/login'
                }}
              >
                Log Out
              </CButton>
            </div>

          </CCardBody>
        </CCard>
      </CCol>

      {/* AVATAR MODAL */}
      <CModal visible={showUploadModal} onClose={() => setShowUploadModal(false)}>
        <CModalHeader>
          <CModalTitle>Update Profile Photo</CModalTitle>
        </CModalHeader>
        <CModalBody className="d-grid gap-3">
          <CButton component="label" color="primary">
            Browse
            <input type="file" accept="image/*" hidden onChange={handleFileUpload} />
          </CButton>
        </CModalBody>
      </CModal>
    </CRow>
  )
}

export default Profile
