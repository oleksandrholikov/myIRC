import socketIO from "socket.io-client";
import { useEffect, useContext, useState } from "react";
import Input from "../Elements/Input.jsx";
import Message from "../Elements/Message.jsx";
import ChatBar from "../Elements/ChatBar.jsx";
import { AuthContext } from "../../hook/UserContexe.jsx";
import { socket } from "../../socket";

export function Home() {
  const { loginInfo, updateloginInfo } = useContext(AuthContext);
  const [message, setMessage] = useState("");
  const [room, setRoom] = useState("general");
  const username = loginInfo?.username || "Anonymous"; 


  const handleSave = async (newUsername, base64Image) => {
  try {
    const response = await fetch("http://localhost:3001/updateUser", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        oldUsername: loginInfo.username,
        newUsername: newUsername,
        avatar: base64Image || "",
      }),
    });

    const result = await response.json();
    if (result.success) {
     
      updateloginInfo({
        username: newUsername,
        avatar: base64Image,
        online: true,
      });
      
    } else {
      console.error("Error:", result.message);
    }
  } catch (err) {
    console.error("Fetch error:", err);
  }
};

  // const sendMessage = () => {
  //   if (message.trim() === "") return;
  //   if (message.startsWith("/$
  

  // useEffect(() => {
  //     socket.on("connect", () => {
  //         console.log("Connected:", socket.id);
  //     });
  // }, []);
  // const handleChange = (e) => {
  //   setUsername(e.target.value);
  //   console.log("change", e.target.value);
  // };
  return (
    <div className="font-mono flex flex-col md:flex-row gap-0.5 bg-gray-800 w-full max-w-7xl h-[95vh] my-4 rounded-xl shadow-md overflow-hidden mx-auto">
      <ChatBar saveChange={handleSave} />
      <div className="flex flex-col flex-1">
        {/* Header */}
        <div className="text-center py-4 border-b border-gray-700">
          <h2 className="text-xl font-semibold">
            Channels - {room || "general"}
          </h2>
        </div>

        {/* Messages */}
        <Message
          saveChange={handleSave}
          socket={socket}
          username={username}
          room={room}
          setRoom={setRoom}
        />
      </div>
    </div>
  );
}
