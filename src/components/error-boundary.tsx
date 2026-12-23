"use client"

import React from "react"

interface ErrorBoundaryProps {
  children: React.ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error): void {
    console.error("Application error boundary caught:", error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="index-empty-state">
          <h2 className="index-empty-title">Something went wrong</h2>
          <p className="index-empty-desc">
            An unexpected error occurred while rendering this view.
          </p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="index-empty-reset-btn">
            Reload home page
          </a>
        </div>
      )
    }

    return this.props.children
  }
}
