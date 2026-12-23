import React from "react"
import { Provider } from "react-redux"

import store from "./src/store"
import { ThemeProvider } from "./src/context/theme"

export default ({ element }) => {
  return (
    <Provider store={store}>
      <ThemeProvider>{element}</ThemeProvider>
    </Provider>
  )
}
