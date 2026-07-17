// Tiny shared holder for the socket.io server instance. app.js creates the
// real `io` object after the DB connects and stores it here via setIO().
// Any other file (controllers, jobs, etc.) that needs to emit a live event
// can then just call getIO() instead of needing `io` passed into it
// directly — avoids circular requires between app.js and the controllers.
let io = null

function setIO(ioServer) {
  io = ioServer
}

function getIO() {
  return io
}

module.exports = { setIO, getIO }