const server = require("socket.io")(process.env.PORT || 8000);
const users = {};
const players = {};
let prev_move = "";

server.on("connection", (socket) => {
    socket.on("join", (data) => {
        try {
            let name_ = data[0];
            let gameId = data[1];
            socket.broadcast.emit("user-joined", name_);
            if (players[gameId] && Object.keys(players[gameId]).length >= 2) {
                socket.emit("game-full");
                return;
            }
            if (players[gameId] && Object.keys(players[gameId]).length == 1) {
                socket.broadcast.emit("opponent-name", name_);
                socket.emit(
                    "self-opponent",
                    users[Object.keys(players[gameId]).toString()].name
                );
                socket.emit("alert", [true, "Opponent joined"])
                socket.broadcast.emit("alert", [true, "Opponent joined", false])
            }
            if (!players[gameId]) {
                players[gameId] = {};
            }
            let color;
            if (Object.keys(players[gameId]).length % 2 === 0) {
                color = "white";
            } else if (
                Object.keys(players[gameId]).length % 2 === 1 &&
                users[Object.keys(players[gameId])[0]].colour === "white"
            ) {
                color = "black";
            } else {
                color = "white";
            }
            players[gameId][socket.id] = { name: name_, colour: color };
            users[socket.id] = { name: name_, colour: color };
        } catch (err) { }
    });
    socket.on("tell-color", () => {
        try {
            socket.emit("listen-color", users[socket.id].colour);
        } catch { }
    });
    socket.on("disconnect", () => {
        for (let gameId in players) {
            if (socket.id in players[gameId]) {
                delete players[gameId][socket.id];
                socket.broadcast.emit("user-disconnect", users[socket.id]);
                socket.broadcast.emit("alert", [true, "Opponent left", false]);
                break;
            }
        }
    });
    socket.on("move", (move = Array) => {
        if ((prev_move === "" || prev_move === "black") && users[socket.id].colour === "white") {
            socket.emit("received-move", move);
            socket.broadcast.emit("received-move", move);
            socket.emit("turn", prev_move);
            socket.broadcast.emit("turn", prev_move);
            prev_move = "white";
        } else if ((prev_move === "white") &&users[socket.id].colour === "black") {
            socket.emit("received-move", move);
            socket.broadcast.emit("received-move", move);
            socket.emit("turn", prev_move);
            socket.broadcast.emit("turn", prev_move);
            prev_move = "black";
        }
    });
    socket.on("draw-offer", ()=>{
        socket.broadcast.emit("draw-offered", [true, "Draw Offered. Do you accept?", true])
    })
    socket.on("draw-accepted", ()=>{
        socket.emit("draw-by-agreement")
        socket.broadcast.emit("draw-by-agreement")
    })
    socket.on("send-msg", msg => {
        let name = users[socket.id].name;
        console.log(`${name}: ${msg}`)
        socket.broadcast.emit("recieve_msg", [name, msg]);
        // socket.broadcast.emit("recieve-msg", name, msg);
        console.log("Emitted")
      });
});
