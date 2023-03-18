const server = require('socket.io')(process.env.PORT || 8000);
const users = {}
let prev_move = ""
const players = {};


server.on('connection', socket=>{
    socket.on('join', data => {try{
        let name_ = data[0]
        let gameId = data[1];
        socket.broadcast.emit('user-joined', name_);
        if (players[gameId] && Object.keys(players[gameId]).length >= 2) {
            socket.emit('game-full');
            return;
        }
        if (players[gameId] && Object.keys(players[gameId]).length == 1) {
            socket.broadcast.emit('opponent-name', name_);
            socket.emit("self-opponent", users[Object.keys(players[gameId]).toString()].name)
        }
        if (!players[gameId]) {
            players[gameId] = {};
        }
        let color;
        if (Object.keys(players[gameId]).length % 2 === 0){
            color = "white"
        }
        else if((Object.keys(players[gameId]).length % 2 === 1) && (users[Object.keys(players[gameId])[0]].colour === "white")){
            color = "black"
        }
        else{
            color = "white"
        }
        players[gameId][socket.id] = {name: name_, colour: color};
        users[socket.id] = {name: name_, colour: color}}
        catch(err){}
    });
    
    socket.on("tell-color", ()=>{
        try{
        socket.emit("listen-color", users[socket.id].colour)}catch{}
    })
    socket.on('disconnect', () => {
        for (let gameId in players) {
            if (socket.id in players[gameId]) {
                delete players[gameId][socket.id];
                socket.broadcast.emit('user-disconnect', users[socket.id]);
                break;
            }
        }
    });
    
    socket.on('move', (move= Array) => {
        if ((prev_move === "" || prev_move === "black" )&& users[socket.id].colour === "white"){
            socket.emit("received-move", move)
            socket.broadcast.emit("received-move", move)
            prev_move = "white"
        }
        else if(users[socket.id].colour === "black" && prev_move === "white"){
            socket.emit("received-move", move)
            socket.broadcast.emit("received-move", move)
            prev_move = "black"
        }
        else{
        }
      socket.broadcast.emit("turn", prev_move)
      socket.emit("turn", prev_move)
    });
    
})

