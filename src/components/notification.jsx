import React, { memo } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faBullhorn,
  faArrowUpRightFromSquare,
} from "@fortawesome/free-solid-svg-icons"

import "./notification.css"

const Notification = () => {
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
    </div>
  )
}

export default memo(Notification)
