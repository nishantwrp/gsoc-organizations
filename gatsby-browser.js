import wrapWithProvider from "./wrap-with-provider"
import {
  checkForServiceWorkerUpdate,
  initServiceWorkerUpdateMonitor,
  notifyServiceWorkerUpdateReady,
} from "./src/utils/serviceWorkerUpdate"

export const wrapRootElement = wrapWithProvider

export const onClientEntry = () => {
  initServiceWorkerUpdateMonitor()
}

export const onServiceWorkerUpdateReady = ({ serviceWorker }) => {
  notifyServiceWorkerUpdateReady(serviceWorker)
}

export const onRouteUpdate = () => {
  checkForServiceWorkerUpdate()
}
