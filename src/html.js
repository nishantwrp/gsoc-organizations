import React from "react"
import PropTypes from "prop-types"

export default function HTML(props) {
  const prePaintInitScript = `
    (function() {
      try {
        var stored = localStorage.getItem('gsoc-orgs-theme');
        var theme = (stored === 'dark' || stored === 'light')
          ? stored
          : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        document.documentElement.setAttribute('data-theme', theme);
        if (window.location.pathname === '/' && window.location.search) {
          var params = new URLSearchParams(window.location.search);
          if (params.get('filters') || params.get('search')) {
            document.documentElement.setAttribute('data-hydrating-filtered', 'true');
            setTimeout(function() {
              document.documentElement.removeAttribute('data-hydrating-filtered');
            }, 1500);
          }
        }
        document.addEventListener('load', function(e) {
          var el = e.target;
          if (el && el.classList && el.classList.contains('org-logo-img')) {
            el.setAttribute('data-loaded', 'true');
            if (el.parentElement) {
              el.parentElement.setAttribute('data-loaded', 'true');
            }
          }
        }, true);
      } catch (e) {}
    })();
  `

  return (
    <html {...props.htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="x-ua-compatible" content="ie=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, maximum-scale=1.0, user-scalable=0"
        />
        <script dangerouslySetInnerHTML={{ __html: prePaintInitScript }} />
        {props.headComponents}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="preconnect"
          href="https://summerofcode.withgoogle.com"
          crossOrigin="anonymous"
        />
        <link
          rel="preconnect"
          href="https://lh3.googleusercontent.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body {...props.bodyAttributes}>
        {props.preBodyComponents}
        <div
          key={`body`}
          id="___gatsby"
          dangerouslySetInnerHTML={{ __html: props.body }}
        />
        {props.postBodyComponents}
      </body>
    </html>
  )
}

HTML.propTypes = {
  htmlAttributes: PropTypes.object,
  headComponents: PropTypes.array,
  bodyAttributes: PropTypes.object,
  preBodyComponents: PropTypes.array,
  body: PropTypes.string,
  postBodyComponents: PropTypes.array,
}
