import { createContext, useCallback, useState, useEffect } from "react";
import { socket } from "../socket";

export const AuthContext = createContext(null);

export const AuthContextProvier = ({children})=>{
    const[loginInfo, setLoginInfo]= useState(()=>{
        try{
            const storedUser = sessionStorage.getItem('user');
            if (storedUser){
                const parsedUser = JSON.parse(storedUser);
                return{
                    username: parsedUser.username,
                    online: true,
                    avatar: parsedUser.avatar,
                }
            }
            return{
                username: null,
                online: false,
                avatar: null,
            } 
        }catch(err){
            console.error(err);
            return{
                username: null,
                online: false,
                avatar: null,
            }
        }
    })
    useEffect(()=>{
        try{
            if(loginInfo.online && loginInfo.username){
                sessionStorage.setItem('user', JSON.stringify(loginInfo));
            }else{
                sessionStorage.removeItem('user');            
            }
        }catch(err){
            console.error(err);
        }
    }, [loginInfo])
    
    const updateloginInfo = useCallback((userInfo)=>{
            setLoginInfo({
                username: userInfo.username,
                online: userInfo.online,
                avatar: userInfo.avatar,
            });            
    }, [])

    const logOutUser = useCallback(()=>{
        socket.emit("logout", loginInfo.username);
        socket.disconnect();
        sessionStorage.removeItem('user');
        setLoginInfo({
            username: null,
            online: false,
            avatar: null,
        });
    }, [])
    
    // console.log("loginInfo: ", loginInfo)
    return(
        <AuthContext.Provider value={{ loginInfo, updateloginInfo, logOutUser}}>
            {children}
        </AuthContext.Provider>
    )
}