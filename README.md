# MY-IRC

**MY-IRC** is a project whose goal is to create a real-time messaging application using  *NODE.js*, *socket*, *React*, *Express*.

##  📂 Project Structure
```
.
├── myIrc
│   ├── public     
│   ├── src
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── assets
│   │   ├── Components
│   │   ├── hook
│   │   ├── index.css
│   │   ├── main.jsx
│   │   └── socket.js
│   └── vite.config.js
├── README.md
└── server
    ├── data
    │   ├── channels.json
    │   └── userInfo.json
    ├── node_modules    
    ├── nodemon.json   
    └── server.js


```

* **server** : backend folder;
* **server/data** : folder for storing information about users and channels;
* **myIrc** : frontend folder;


## ⚙️ Features

### 💬 Commands

* **/nick <nickname>** : Change the user's nickname on the server;

* **/list <string>** : Lists available channels on the server. If a string is specified, only channels containing that string are displayed;

* **/create <channel>** : Creates a channel on the server;

* **/delete <channel>** : Deletes a channel from the server;

* **/join <channel>** : Joins a channel on the server;

* **/leave <channel>** : Leaves a channel on the server;

* **/users** : Lists users currently connected to the channel;

* **/msg <nickname> <message>** : Sends a private message to a specific user;

* **<message>** : Sends a message to all users connected to the channel.

* the ability to add an avatar and change your username through the form;

## 🚀 Installation

1. Clone the repository: 
```bash
    git clone git@github.com:EpitechWebAcademiePromo2026/W-JSC-502-PAR-2-1-irc-oleksandr.holikov.git my_irc
    cd my_irc
```

2.  Go to the FrontEnd folder and install all dependencies:
```bash
    cd myIrc
    npm install
```
3.  Go to the server folder and install all dependencies:
```bash
    cd ../server
    npm install
```
4.  Run the backEnd server:
```bash
    npm run devStart
``` 
5.  Run the React-App:
```bash
    cd ../myIrc
    npm run dev
``` 


## 📝 Author

Developers : Kandyss CAMIER & Oleksandr HOLIKOV