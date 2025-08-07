import Button  from "../Elements/Button.jsx"
import Input from "../Elements/Input.jsx"
import io from "socket.io-client";
import { useState, useEffect1, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from 'lucide-react';
import icon from  '../../assets/icon.png';
import { AuthContext } from "../../hook/UserContexe.jsx";
import { socket } from "../../socket";

// const socket = io.connect("http://localhost:3001");

export function IndexPage(){
    const [username, setUsername] = useState("");
    const [room, setRoom] = useState("general");
    const {loginInfo, updateloginInfo} = useContext(AuthContext);
    const navigate = useNavigate();
    

    const handleClick =()=>{
        if (username.trim() !== "") {
          socket.connect();
          socket.emit("set_username", username);
          // socket.emit("join_room", room, username);
          updateloginInfo({...loginInfo, username: username, online: true});
          navigate("/home");
        }
        // console.log('click')
    }
    const handleChange =(e)=>{
        setUsername(e.target.value)
        // console.log('change', e.target.value)
    }
  
    // console.log(username)

    return (
    <div className="relative min-h-screen w-full overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-40"
        // style={{ backgroundImage: `url(${bgImage})` }}
      />
    
      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen gap-8 px-4">
        {/* Logo */}
        <img src={icon} alt="K&S logo" className="w-100 h-auto drop-shadow-xl" />

        {/* Input + Button */}
        <div className="flex w-full max-w-md bg-white/90 rounded-full overflow-hidden shadow-lg">
          <Input
            className="flex-grow px-5 py-3 text-black bg-transparent focus:outline-none placeholder-gray-500"
            IPplaceholder= "Your username..."
            IPtype='text'
            IPname='username'            
            IPchange={handleChange}
          />         
          <button
            onClick={handleClick}
            className=" hover:bg-gray-300 rounded-full p-3 hover:cursor-pointer text-[#4b3bff]"
            // style={{backgroundColor: '#e2e2e2'}}
            >            
            <ArrowRight color="#4b3bff" />
          </button>
        </div>
      </div>
    </div>
  );    
}
