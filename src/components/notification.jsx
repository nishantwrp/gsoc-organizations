import React, { useState, memo } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faBullhorn,
  faArrowUpRightFromSquare,
  faXmark,
} from "@fortawesome/free-solid-svg-icons"

import "./notification.css"

const Notification = () => {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) {
    return null
  }

  return (
    <div className="notification-banner" role="status">
      <div className="notification-content">
        <span className="notification-icon" aria-hidden="true">
          <FontAwesomeIcon icon={faBullhorn} />
        </span>
        <p className="notification-text">
          Coding period for GSoC 2026 has started. Check the official{" "}
          <a
            href="https://developers.google.com/open-source/gsoc/timeline"
            target="_blank"
            rel="noreferrer"
            className="notification-link"
          >
            <span>program timeline</span>
            <FontAwesomeIcon
              icon={faArrowUpRightFromSquare}
              className="notification-link-icon"
            />
          </a>
          .
        </p>
      </div>
      <button
        type="button"
        className="notification-dismiss"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
      >
        <FontAwesomeIcon icon={faXmark} />
      </button>
    </div>
  )
}

export default memo(Notification)
