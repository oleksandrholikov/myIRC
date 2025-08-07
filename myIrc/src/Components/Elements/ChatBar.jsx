import { useState, useContext, useEffect } from "react";
import { AuthContext } from "../../hook/UserContexe.jsx";
import { useNavigate } from "react-router-dom";
import { LogOut } from 'lucide-react';
import { socket } from "../../socket";


export default function ChatBar({saveChange}) {
const {loginInfo, updateloginInfo,logOutUser} = useContext(AuthContext);
const navigate = useNavigate();
const [showModel, setShowModel] = useState(false);
const [newUsername, setNewUsername] = useState(loginInfo.username);
const [base64Image, setBase64Image] = useState(loginInfo.avatar || "");
const [channelList, setChannelList] = useState([]);
const [loadList, setLoadList]= useState(0);

const [privateMessages, setPrivateMessages] = useState([]);


useEffect(() => {
  socket.emit("command", { raw: "/list" });  
}, [loadList]);
useEffect(() => {
  socket.on("channel_list", (channels) => {    
    setChannelList(channels); 
  });

  return () => {
    socket.off("channel_list");
  };
}, []);
useEffect(() => {
  const handler = (data) => {
    if (data.channel) {      
      setLoadList(prev => prev + 1);
    }
  };
  socket.on("server_message", handler);
  return () => socket.off("server_message", handler);
}, []);

useEffect(()=>{
  socket.emit('server_message', (data)=>{
    console,log(data.message)
  })
},[])
// console.log(channelList)

useEffect(() => {
  const handlePrivateMessage = (data) => {
    const sender = data.from;

    setPrivateMessages((prev) => {
      if (!prev.includes(sender)) {
        return [sender, ...prev];
      }
      return prev;
    });
  };

  socket.on("private_message", handlePrivateMessage);

  return () => {
    socket.off("private_message", handlePrivateMessage);
  };
}, []);

const handlerLogOut = () =>{
  const isConfirmd = confirm("Are you sure you want to log out?")
  if (!isConfirmd) return;
  logOutUser();
  navigate("/");
}

const handlerFiileChange = (e)=>{
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onloadend = () => {
    setBase64Image(reader.result);
  };  
  if (file) reader.readAsDataURL(file);
  }

  const onSaveClick = async () => {
  await saveChange(newUsername, base64Image);
  setShowModel(false);
}
   return (
     <>
       <div className="w-60 h-full flex flex-col justify-between py-4 px-3 border-r border-gray-700 md:w-1/4 w-full border-b md:border-b-0 md:border-r">
         <h2>Private Messages :</h2>
         {privateMessages.length > 0 ? (
           privateMessages.map((user) => (
             <div key={user}>
               <h3 className="text-base">@{user}</h3>
             </div>
           ))
         ) : (
           <p className="text-sm text-gray-400">No private messages</p>
         )}

         <hr className="my-2 border-gray-600" />

         <div className="space-y-4 overflow-y-auto max-h-[calc(100vh-350px)]">
           <h2>Channels List:</h2>
           {Array.isArray(channelList) ? (
             channelList.map((channel) => (
               <div key={channel}>
                 <h3 className="text-lg">#{channel}</h3>
               </div>
             ))
           ) : (
             <p>No channels available</p>
           )}
         </div>

         <div className="mt-auto">
           <div className="flex items-center justify-between bg-purple-700 p-2 rounded-full">
             <div className="bg-purple-900 w-10 h-10 rounded-full overflow-hidden mr-3">
               {loginInfo.avatar ? (
                 <img
                   src={loginInfo.avatar}
                   alt="avatar"
                   className="w-full h-full object-cover rounded-full"
                 />
               ) : (
                 <div className="w-full h-full flex items-center justify-center text-white font-bold">
                   {loginInfo.username.slice(0, 2).toUpperCase()}
                 </div>
               )}
             </div>
             <div>
               <p>@{loginInfo.username}</p>
               <button
                 onClick={() => setShowModel(true)}
                 className="text-xs underline text-white"
               >
                 Edit
               </button>
             </div>
             <LogOut
               className="hover:cursor-pointer hover:opacity-75"
               color="#4b3bff"
               onClick={handlerLogOut}
             />
           </div>
         </div>
       </div>

       {/* Modal */}
       {showModel && (
         <div
           className="fixed inset-0  flex items-center justify-center z-50"
           style={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}
         >
           <div className="bg-white p-6 rounded-lg w-[350px] text-black space-y-4">
             <h2 className="text-lg font-semibold text-center">Edit Profile</h2>

             <div>
               <label className="block text-sm">Username:</label>
               <input
                 type="text"
                 value={newUsername}
                 onChange={(e) => setNewUsername(e.target.value)}
                 className="w-full border rounded px-2 py-1"
               />
             </div>

             <div>
               <label className="block text-sm">Avatar (optional):</label>
               <input
                 type="file"
                 accept="image/*"
                 onChange={handlerFiileChange}
                 className="w-full"
               />
               {base64Image && (
                 <img
                   src={base64Image}
                   alt="preview"
                   className="mt-2 w-16 h-16 object-cover rounded-full mx-auto"
                 />
               )}
             </div>
             <div className="flex justify-end gap-2">
               <button
                 onClick={() => setShowModel(false)}
                 className="px-4 py-1 bg-gray-300 rounded"
               >
                 Cancel
               </button>
               <button
                 onClick={onSaveClick}
                 className="px-4 py-1 bg-purple-600 text-white rounded"
               >
                 Save
               </button>
             </div>
           </div>
         </div>
       )}
     </>
   );

}