import { useEffect, useContext, useState } from "react";
import { AuthContext } from "../../hook/UserContexe.jsx";
import { data } from "react-router-dom";
import EmojiPicker from "emoji-picker-react";
import { Emoji } from "emoji-picker-react";

export function Message({ socket, username, room, setRoom, saveChange }) {
  const { loginInfo } = useContext(AuthContext);
  const [message, setMessage] = useState("");
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [roomInput, setRoomInput] = useState("general");
  const [messageList, setMessageList] = useState([]);
  const [guideList, setGuideList] = useState([]);

  const [showPicked, setShowPicked] = useState(false);
  // console.log("SMS=List: ", messageList)
  useEffect(() => {
    const handler = (data) => {
      // console.log("data: ", data)
      setMessageList((list) => [...list, data]);
      if (data.command === "join") {
        setRoom(data.channelName);
        setMessageList([]);
        setMessageList((list) => [...list, data]);
      }
      if (data.command === "leave") {
        setRoom("general");
        setMessageList([]);
        setMessageList((list) => [...list, data]);
      }
      if (data.command === "delete") {
        setRoom("general");
        setMessageList([]);
        setMessageList((list) => [...list, data]);
      }
    };
    socket.on("server_message", handler);
    return () => socket.off("server_message", handler);
  }, []);

  const sendMessage = async () => {
    if (message !== "") {
      if (message.startsWith("/nick")) {
        const newUsername = message.split(" ")[1];
        if (newUsername) {
          saveChange(newUsername, loginInfo.avatar);
          return;
        }
      }
      if (message.startsWith("/")) {
        socket.emit("command", { raw: message, auther: loginInfo.username });
        return;
      }

      if (message.startsWith("/list")) {
        socket.emit("list_rooms", (rooms) => {
          const listMessage = {
            // author: "Server",
            message: `Available rooms: ${rooms.join(", ")}`,
          };
          setMessageList((list) => [...list, listMessage]);
        });
        setMessage("");
        return;
      }
      // if (message.startsWith("/create")) {
      //   const newRoom = message.split(" ")[1];
      //   if (newRoom) {
      //     setRoom(newRoom);
      //     setRoomInput(newRoom);
      //     setMessageList([]);
      //     socket.emit("create_room", newRoom);
      //     socket.emit("join_room", newRoom, username);
      //     // setMessage(`Room "${newRoom}" créée et rejointe.`);
      //   }
      //   return;
      // }

      // if (message.startsWith("/join")) {
      //   const newRoom = message.split(" ")[1];
      //   if (newRoom) {
      //     setRoom(newRoom);
      //     setRoomInput(newRoom);
      //     setMessageList([]);
      //     socket.emit("join_room", newRoom, username);
      //   }
      //   return;
      // }

      const messageData = {
        room: room,
        author: username,
        message: message,
        time:
          new Date(Date.now()).getHours() +
          ":" +
          new Date(Date.now()).getMinutes(),
      };
      await socket.emit("send_message", messageData);
      // setMessageList((list) => [...list, messageData]);
    }
  };

  const SuggestionList = [
    {
      suggestion: "/nick",
      description: "Define the username (/nick <nickname>)",
    },
    {
      suggestion: "/list",
      description: "List all the channels (/list <string>)",
    },
    {
      suggestion: "/create",
      description: "Create a channel (/create <channel>)",
    },
    {
      suggestion: "/delete",
      description: "Delete a channel (if you created it) (/delete <channel>)",
    },
    {
      suggestion: "/join",
      description: "Join a channel (/join <channel>)",
    },
    {
      suggestion: "/leave",
      description: "Leave a channel (/leave <channel>)",
    },
    {
      suggestion: "/users",
      description: "List of all connected users (/users)",
    },
    {
      suggestion: "/msg",
      description: "Send a private message to a user (/msg nickname message)",
    },
  ];
  useEffect(() => {
    socket.on("received_message", (data) => {
      console.log("[CLIENT] message reçu :", data);
      setMessageList((list) => [...list, data]);
      // console.log(data);
    });
    return () => {
      socket.off("received_message");
    };
  }, [socket]);

  useEffect(() => {
    socket.on("welcome_message", (data) => {
      setWelcomeMessage(data.message);
      console.log("Room rejointe :", data.room);
    });
  }, []);

  useEffect(() => {
    socket.on("welcome_message", (data) => {
      const welcomeData = {
        author: "Knock & Start",
        message: data.message,
        time:
          new Date(Date.now()).getHours() +
          ":" +
          new Date(Date.now()).getMinutes(),
      };

      setMessageList((list) => [...list, welcomeData]);
      console.log("Room rejointe :", data.room);
    });

    return () => {
      socket.off("welcome_message");
    };
  }, []);

  useEffect(() => {
    if (message.startsWith("/")) {
      const filteredSuggestion = SuggestionList.filter((cmd) =>
        cmd.suggestion.startsWith(message.split(" ")[0])
      );
      setGuideList(filteredSuggestion);
    }
    //  return
    //
    else {
      setGuideList("");
    }
  }, [message]);

  socket.on("user_list", (usersname) => {
    console.log("Online users:", usersname);
  });

  socket.on("private_message", ({ from, message }) => {
    alert(`Private message from ${from}: ${message}`);
  });

  return (
    <>
      <div className="flex flex-col flex-1 overflow-auto">
        <div className="flex-1 p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-200px)]">
          <div className="text-left flex flex-col items-start px-2 sm:px-4">
            {messageList.map((messageContent, index) => (
              <div
                key={index}
                className={`mb-2 w-full flex ${
                  messageContent.author === loginInfo.username
                    ? "justify-end"
                    : messageContent.author === "Knock & Start"
                    ? "justify-center"
                    : "justify-start"
                }`}
              >
                <div className="max-w-[85%] sm:max-w-[70%]">
                  <p
                    className={`text-sm font-semibold flex items-center gap-2 ${
                      messageContent.author === "Knock & Start"
                        ? "justify-center"
                        : ""
                    }`}
                  >
                    {messageContent.author}
                    <span className="text-xs font-medium text-gray-500">
                      {messageContent.time}
                    </span>
                  </p>

                  <p
                    className={`
                      ${
                        messageContent.author === "Knock & Start"
                          ? "text-white italic text-center"
                          : "inline-block px-4 py-2 rounded-full"
                      }
                      ${
                        messageContent.author === loginInfo.username
                          ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white"
                          : messageContent.author === "Knock & Start"
                          ? ""
                          : "bg-gray-300 text-black"
                      }
                    `}
                  >
                    {messageContent.message}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {guideList.length > 0 && (
        <div
          className="p-4 bg-white max-w-[70%] fixed text-left rounded-xl border
          bottom-13 left-56%"
        >
          {guideList.map((guide, index) => (
            <div key={index} className="py-1 px-2 text-black">
              <span className="font-bold">{guide.suggestion}</span>
              <span className="px-3">{guide.description}</span>
            </div>
          ))}
        </div>
      )}
      {showPicked && (
        <div className="fixed bottom-13 right-25">
          <EmojiPicker
            theme="auto"
            emojiStyle="google"
            previewConfig={{
              showPreview: false,
            }}
            width={400}
            onEmojiClick={(emojiData) =>
              setMessage((prevMessage) => prevMessage + emojiData.emoji)
            }
          />
        </div>
      )}
      <div className="p-4 border-t border-gray-700">
        <div className="flex bg-purple-800 rounded-full px-4 py-2">
          <input
            placeholder="Type..."
            className="flex-1 bg-transparent text-white placeholder-white outline-none"
            value={message}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                sendMessage();
                setMessage("");
              }
            }}
            onChange={(event) => {
              setMessage(event.target.value);
            }}
            type="text"
          />
          <button
            className="p-1 rounded-full hover:bg-purple-100 transition duration-200 hover:scale-110"
            onClick={() => setShowPicked(!showPicked)}
          >
            {showPicked ? (
              <Emoji unified="1f423" size="20" />
            ) : (
              <Emoji unified="1f4e6" size="20" />
            )}
          </button>
        </div>
      </div>
    </>
  );
}

export default Message;
