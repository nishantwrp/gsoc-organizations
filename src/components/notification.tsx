import React, { memo } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faBullhorn,
  faArrowUpRightFromSquare,
} from "@fortawesome/free-solid-svg-icons"

import "./notification.css"
import { getProgramConfig } from "@/lib/program-config"

function NotificationComponent() {
  const { notification } = getProgramConfig()

  if (
    !notification?.enabled ||
    !Array.isArray(notification.segments) ||
    notification.segments.length === 0
  ) {
    return null
  }

  return (
    <div className="notification-banner" role="status">
      <div className="notification-content">
        <span className="notification-icon" aria-hidden="true">
          <FontAwesomeIcon icon={faBullhorn} />
        </span>
        <p className="notification-text">
          {notification.segments.map((segment, index) =>
            segment.href ? (
              <a
                key={`${segment.href}-${index}`}
                href={segment.href}
                target="_blank"
                rel="noreferrer"
                className="notification-link"
              >
                <span>{segment.text}</span>
                <FontAwesomeIcon
                  icon={faArrowUpRightFromSquare}
                  className="notification-link-icon"
                  aria-hidden="true"
                />
              </a>
            ) : (
              <React.Fragment key={index}>{segment.text}</React.Fragment>
            )
          )}
        </p>
      </div>
    </div>
  )
}

export const Notification = memo(NotificationComponent)
export default Notification
