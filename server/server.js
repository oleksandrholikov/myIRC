import express from "express";
import cors from "cors";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { Server } from "socket.io";
import http from "http";
import { create } from "node:domain";
import fs from "fs";
import path from "path";
import { socket } from "../myIrc/src/socket.js";

const app = express();
const PORT = 3001;

const server = createServer(app);

const __dirname = dirname(fileURLToPath(import.meta.url));
const users = new Map();
const roomUsers = new Map();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// connecting this JSON
const userInfoFile = join(__dirname, "data/userInfo.json");
const channelsList = join(__dirname, "data/channels.json");
app.use(express.json());

// up-to-date jsonfile
app.post("/updateUser", (req, res) => {
  const { oldUsername, newUsername, avatar } = req.body;

  if (!oldUsername || !newUsername) {
    return res.status(400).json({ success: false, message: "Missing fields" });
  }

  try {
    let users = JSON.parse(fs.readFileSync(userInfoFile, "utf-8"));
    const index = users.findIndex((user) => user.username === oldUsername);
    if (index === -1) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    users[index].username = newUsername;
    if (avatar !== undefined) users[index].avatar = avatar;

    fs.writeFileSync(userInfoFile, JSON.stringify(users, null, 2));

    for (const [id, socket] of io.of("/").sockets) {
      if (socket.username === oldUsername) {
        socket.username = newUsername;
      }
    }

    io.emit("server_message", {
      message: `${oldUsername} changed nickname to ${newUsername}`,
      author: "Knock & Start",
    });

    io.emit("username_updated", { oldUsername, newUsername });

    res.json({ success: true });
  } catch (err) {
    console.error("Error in /updateUser:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);
  socket.join("general");
  // console.log(`User connected: ${socket.id}`);
  // console.log(`user ${socket.id} in default 'general' room right now`);

  socket.on("command", ({ raw, auther }) => {
    const parts = raw.trim().split(" ");
    const command = parts[0];
    const args = parts.slice(1);

    switch (command) {
      case "/nick":
        handlerNick(socket, args);
        break;
      case "/create":
        handlerCreateChannel(socket, args, auther);
        break;

      case "/join":
        handlerJoinChannel(socket, args);
        break;
      case "/delete":
        handlerDeleteChannel(socket, args, auther);
        break;

      case "/leave":
        handlerLeaveChannel(socket, args);
        break;

      case "/users":
        handlerListUsers(socket);
        break;

      case "/msg":
        handlerPrivateMsg(socket, args);
        break;

      case "/list":
        handlerListChannels(socket, args);
        break;
    }
  });

  socket.on("set_username", (username) => {
    socket.username = username;
    console.log(`The username is ${username} while the id is ${socket.id}`);

    try {
      const data = fs.readFileSync(userInfoFile, "utf-8");
      const users = JSON.parse(data);

      const exists = users.some((user) => user.username === username);

      if (!exists) {
        users.push({
          username: username,
          socketId: socket.id,
          avatar: "",
          online: true,
        });
        fs.writeFileSync(userInfoFile, JSON.stringify(users, null, 2));
        console.log(`[userInfo.json] User "${username}" was added.`);
      } else {
        users.forEach((u) => {
          if (u.username === username) {
            u.socketId = socket.id;
            u.online = true;
          }
        });
        fs.writeFileSync(userInfoFile, JSON.stringify(users, null, 2));
        console.log(`[userInfo.json] "${username}" -> online: true`);
      }
    } catch (err) {
      console.error("Error during processing set_username:", err);
    }
  });
  socket.on("send_message", (data) => {
    io.to(data.room).emit("received_message", data);
    console.log(
      `[SERVER] Message reçu dans room ${data.room} par ${data.author}`
    );
    console.log(data);
  });

  socket.on("logout", () => {
    console.log(`User disconnected: ${socket.id}`);
    try {
      const data = fs.readFileSync(userInfoFile, "utf-8");
      const users = JSON.parse(data);

      const updated = users.map((user) => {
        if (user.username === socket.username) {
          return { ...user, online: false };
        }
        return user;
      });

      fs.writeFileSync(userInfoFile, JSON.stringify(updated, null, 2));
      console.log(`[userInfo.json] ${socket.username} -> online: false`);
    } catch (err) {
      console.error("Error during disconnect:", err);
    }
  });
});
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

// FUNCTIONS HANDLERS
function handlerNick(socket, args) {
  const newNick = args[0];
  if (!newNick)
    return socket.emit("server_message", {
      message: "Usage: /nick <newName>",
      author: "Knock & Start",
    });

  try {
    socket.username = newNick;
    io.emit("server_message", {
      message: `${oldName} changed nickname to ${newNick}`,
      author: "Knock & Start",
    });
  } catch (err) {
    console.error("Error during processing handlerNick:", err);
  }
}

function handlerCreateChannel(socket, args, auther) {
  const username = auther;
  const name = args[0];
  if (!name)
    return socket.emit("server_message", {
      message: "Usage: /create <channel>",
      author: "Knock & Start",
    });
  // console.log("username:", username)
  if (!channels.has(name)) {
    channels.set(name, {
      owner: username,
      sockets: new Set(),
      lastActivity: new Date(),
    });
    saveChannels();
    io.emit("server_message", {
      message: `Channel "${name}" was created by ${username}.`,
      channel: true,
      author: "Knock & Start",
    });
  } else {
    socket.emit("server_message", {
      message: `Channel "${name}" already exists.`,
      channel: false,
      author: "Knock & Start",
    });
  }
}

function handlerJoinChannel(socket, args) {
  const name = args[0];
  if (!name)
    return socket.emit("server_message", {
      message: "Usage: /join <channel>",
      author: "Knock & Start",
    });

  socket.join(name);
  if (!channels.has(name)) {
    channels.set(name, {
      sockets: new Set(),
      lastActivity: new Date(),
    });
  }

  let existingChannels = [];

  try {
    const data = fs.readFileSync(channelsList, "utf-8");
    existingChannels = JSON.parse(data);

  } catch (err) {
    console.error("Error with channelsList:", err);
    return socket.emit("server_message", {
      message: "Unable to join channel.",
      author: "Knock & Start",
    });
  }

  const existsNow = existingChannels.some((channel) => channel.name === name);
  if (!existsNow) {
    return socket.emit("server_message", {
      message: `Channel "${name}" does not exist.`,
      author: "Knock & Start",
    });
  }
  socket.join(name);
  if (!channels.has(name)) {
    channels.set(name, {
      sockets: new Set(),
      lastActivity: new Date(),
    });
  }

  const channel = channels.get(name);
  channel.sockets.add(socket.id);
  channel.lastActivity = new Date();
  saveChannels();
  socket.emit("server_message", {
    message: `You joined ${name}`,
    command: "join",
    channelName: name,
    author: "Knock & Start",
  });
  socket.to(name).emit("server_message", {
    message: `${socket.username} joined the room`,
    author: "Knock & Start",
  });
}

function handlerListChannels(socket, args) {
  const search = args[0]?.toLowerCase();
  console.log("args:", args);
  const channelList = Array.from(channels.keys()).filter((ch) => {
    return !search || ch.toLowerCase().includes(search);
  });
  console.log(channelList);
  socket.emit("channel_list", channelList);
  if (args.length > 0) {
    socket.emit("server_message", {
      message: `Channels: ${channelList.join(", ")}`,
      author: "Knock & Start",
    });
  }

  // return channelList
}

function handlerDeleteChannel(socket, args, auther) {
  const owner = auther;
  const name = args[0];
  if (!name)
    return socket.emit("server_message", {
      message: "Usage: /delete <channel>",
      author: "Knock & Start",
    });
  if (channels.has(name)) {
    const channel = channels.get(name);
    if (channel.owner === owner) {
      channels.delete(name);
      saveChannels();
      io.emit("server_message", {
        message: `Channel "${name}" was deleted.`,
        channel: true,
        author: "Knock & Start",
        command: "delete", 
      });
    } else {
      socket.emit("server_message", {
        message: "You are not the creator of this channel",
        author: "Knock & Start",
      });
    }
  }
}

function handlerLeaveChannel(socket, args) {
  const name = args[0];
  const user = socket.id;
  if (!name)
    return socket.emit("server_message", {
      message: "Usage: /leave <channel>",
      author: "Knock & Start",
    });
  socket.leave(name);
  if (!channels.has(name)) return;
  const channel = channels.get(name);
  channel.sockets.delete(user);
  channel.lastActivity = new Date();
  saveChannels();
  socket.emit("server_message", {
    message: `You left ${name}`,
    command: "leave",
    author: "Knock & Start",
  });
  socket.to(name).emit("server_message", {
    message: `${socket.username} left the room`,
    author: "Knock & Start",
  });
}

function handlerListUsers(socket) {
  const rooms = Array.from(socket.rooms).filter((room) => room !== socket.id);
  const currentRoom = rooms.at(-1);
  console.log("room:", currentRoom);
  try {
    const userData = JSON.parse(fs.readFileSync(userInfoFile, "utf-8"));
    const channelData = JSON.parse(fs.readFileSync(channelsList, "utf-8"));

    if (currentRoom === "general") {
      const onlineUsers = userData.filter((user) => user.online);
      socket.emit("server_message", {
        message: `Users online: ${onlineUsers
          .map((user) => user.username)
          .join(", ")}`,
        author: "Knock & Start",
      });
    } else {
      const channel = channelData.find((ch) => ch.name === currentRoom);
      if (!channel)
        return socket.emit("server_message", {
          message: "Channel not found",
          author: "Knock & Start",
        });
      const usersInRoom = channel.sockets.map((socketId) => {
        const found = userData.find((user) => user.socketId === socketId);
        return found?.username || "Anonim";
      });
      socket.emit("server_message", {
        message: `Users in ${currentRoom}: ${usersInRoom.join(", ")}`,
        author: "Knock & Start",
      });
    }
  } catch (err) {
    console.error("Error o,n handlerListUsers:", err);
  }
}
//working with channels
function loadChannels() {
  try {
    const data = fs.readFileSync(channelsList, "utf-8");
    const parsedList = JSON.parse(data);
    const map = new Map();
    parsedList.forEach((ch) => {
      map.set(ch.name, {
        owner: ch.owner,
        sockets: new Set(ch.sockets),
        lastActivity: new Date(ch.lastActivity),
      });
    });
    return map;
  } catch (err) {
    console.error("Could not load channels.json:", err);
    return new Map();
  }
}

function saveChannels() {
  const arr = Array.from(channels.entries()).map(([name, obj]) => ({
    name,
    owner: obj.owner,
    sockets: Array.from(obj.sockets),
    lastActivity: obj.lastActivity.toISOString(),
  }));
  fs.writeFileSync(channelsList, JSON.stringify(arr, null, 2));
}

function cleanOldChannels() {
  const now = Date.now();
  // const twoDays = 2 * 24 * 60 * 60 * 1000;
  const fiveMinutes = 5 * 60 * 1000;

  let removed = 0;

  for (const [name, channel] of channels.entries()) {
    const last = new Date(channel.lastActivity);
    console.log("last: ", last);
    console.log(`[DEBUG] Checking channel "${name}"`);
    console.log(`[DEBUG] lastActivity type: ${typeof channel.lastActivity}`);
    console.log(`[DEBUG] lastActivity value: ${channel.lastActivity}`);
    if (now - channel.lastActivity.getTime() > fiveMinutes) {
      channels.delete(name);
      removed++;

      io.emit("server_message", {
        message: `Channel "${name}" was automatically removed due to inactivity.`,
        channel: true,
        author: "Knock & Start",
      });
    }
  }

  if (removed > 0) {
    console.log(`[CLEANUP] Removed ${removed} inactive channel(s).`);
    saveChannels();
  }
}



function handlerPrivateMsg(socket, args) {
  const sendTo = args[0];
  const message = args.slice(1).join(" ");

  if (!sendTo || !message) {
    return socket.emit("server_message", {
      message: "Send a private message to a user /msg <nickname> <message>",
      author: "Knock & Start",
    });
  }

  try {
    const userData = JSON.parse(fs.readFileSync(userInfoFile, "utf-8"));

    const send = userData.find(
      (user) => user.username === sendTo && user.online
    );

    if (!send) {
      return socket.emit("server_message", {
        message: `User "${sendTo}" not found or not online.`,
        author: "Knock & Start",
      });
    }

    io.to(send.socketId).emit("private_message", {
      from: socket.username,
      to: sendTo,
      message: message,
    });

    socket.emit("server_message", {
      message: `Private message sent to ${sendTo}: ${message}`,
      author: "Knock & Start",
    });

  } catch (err) {
    console.error("Error in handlerPrivateMsg:", err);
    socket.emit("server_message", {
      message: "Internal server error while sending private message.",
      author: "Knock & Start",
    });
  }
}



// Call function
const channels = loadChannels();
cleanOldChannels();

console.log("Setting up interval to clean old channels...");

setInterval(() => {
  cleanOldChannels();
}, 10000); // каждые 10 сек

console.log("channels", channels);
