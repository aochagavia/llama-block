# Starts the web-ext browser at lobsters or hacker news with the extension installed.
(cd dist &&
  npx web-ext run --start-url "https://lobste.rs"
  )