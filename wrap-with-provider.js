import React from "react"
import { Provider } from "react-redux"
import { config } from "@fortawesome/fontawesome-svg-core"
import "@fortawesome/fontawesome-svg-core/styles.css"

import store from "./src/store"
import { ThemeProvider } from "./src/context/theme"
import PwaUpdatePopup from "./src/components/pwa-update-popup"

config.autoAddCss = false

export default ({ element }) => {
  return (
    <Provider store={store}>
      <ThemeProvider>
        {element}
        <PwaUpdatePopup />
      </ThemeProvider>
    </Provider>
  )
}
