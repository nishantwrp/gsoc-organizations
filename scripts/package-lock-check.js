const fs = require("fs")
fs.readFile("package-lock.json", err => {
  if (err) {
    return
  }
  throw new Error("package-lock.json found!")
})
