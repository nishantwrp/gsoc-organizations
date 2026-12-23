import React from "react"
import { Link } from "gatsby"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons"

import "../styles/theme.css"
import "./404.css"

import SEO from "../components/seo"
import Logo from "../components/logo"

const NotFoundPage = () => (
  <main className="page-404-container">
    <SEO title="404 - Not found" />
    <div className="page-404-card">
      <div className="page-404-logo">
        <Logo size={22} />
      </div>
      <h1 className="page-404-header">404</h1>
      <p className="page-404-title">Page not found</p>
      <p className="page-404-desc">
        The organization or page you&apos;re looking for doesn&apos;t exist or
        may have moved.
      </p>
      <Link to="/" className="page-404-btn">
        <FontAwesomeIcon icon={faArrowLeft} />
        <span>Back to Organizations</span>
      </Link>
    </div>
  </main>
)

export default NotFoundPage
