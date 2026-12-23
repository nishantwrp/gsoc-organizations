import React from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons"

import "@/pages/404.css"

import Logo from "@/components/logo"

export const metadata: Metadata = {
  title: "404 - Not found",
}

export default function NotFoundPage() {
  return (
    <main className="page-404-container">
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
        <Link href="/" className="page-404-btn">
          <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
          <span>Back to Organizations</span>
        </Link>
      </div>
    </main>
  )
}
