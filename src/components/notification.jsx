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
          GSoC 2027 has been{" "}
          <a
            href="https://opensource.googleblog.com/2026/12/collaborate-code-create-gsoc-2027-is-here.html"
            target="_blank"
            rel="noreferrer"
            className="notification-link"
          >
            <span>announced</span>
            <FontAwesomeIcon
              icon={faArrowUpRightFromSquare}
              className="notification-link-icon"
            />
          </a>
          . Check the program timeline{" "}
          <a
            href="https://developers.google.com/open-source/gsoc/timeline"
            target="_blank"
            rel="noreferrer"
            className="notification-link"
          >
            <span>here</span>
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
