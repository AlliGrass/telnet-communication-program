import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from '@tauri-apps/api/event';
import "./App.css";

function App() {
  const [currentIpAddress, setCurrentIpAddress] = useState("192.168.1.101")
  const [currentPort, setCurrentPort] = useState("8899")

  const [newIpAddress, setNewIpAddress] = useState(currentIpAddress)
  const [newPort, setNewPort] = useState(currentPort)
  
  const [changeIpAddressState, setChangeIpAddressState] = useState<Boolean>(false)

  const [availableServer, setAvailableServer] = useState<Boolean>(true)
  const [currentActiveButton, setCurrentActiveButton] = useState<Number>() 

  const [isServerConnected, setIsServerConnected] = useState<Boolean>(false)

  useEffect(() => {
    listen('connection-communication', (event) => {
      const receivedByte: any = event.payload
      setCurrentActiveButton(receivedByte)
    })  
  }, []);

  async function connectServer() {
    let availableConnectionStatus: boolean = await invoke('check_connection', {ipAddress: currentIpAddress, ipPort: currentPort});
    if (availableConnectionStatus) {
      setAvailableServer(true)
      setIsServerConnected(true)
      invoke("connect_to_server", {ipAddress: currentIpAddress, ipPort: currentPort})
    } else {
      setAvailableServer(false)
    }
  }

  async function setNewDetails() {
    let availableConnectionStatus: boolean = await invoke('check_connection', {ipAddress: newIpAddress, ipPort: newPort});
    setAvailableServer(availableConnectionStatus)
    setCurrentIpAddress(newIpAddress)
    setCurrentPort(newPort)
    toggleChangeIpAddressState()
  }

  function toggleChangeIpAddressState() {
    setNewIpAddress(currentIpAddress)
    setNewPort(currentPort)
    setChangeIpAddressState(!changeIpAddressState)
  }

  return (
    <main className="container">


      <div>
        
        {changeIpAddressState? 
          <>
            <div className="address-port">
              <input className="address-input" onChange={(e) => {setNewIpAddress(e.target.value)}} value={newIpAddress}/>
              <input className="port-input" onChange={(e) => {setNewPort(e.target.value)}} value={newPort}/>
            </div>
            <button onClick={setNewDetails}>Set New Details</button>
            <button onClick={toggleChangeIpAddressState}>Cancel Change</button>
          </>
          : 
          <>
            <div className="address-port">
              <span>IP: {currentIpAddress}</span> 
              <span>Port: {currentPort}</span>
            </div>
            <div style={{visibility: isServerConnected? "hidden" : "visible"}}>
              <p className="available-server-error" style={{visibility: availableServer? "hidden" : "visible"}}>No Available Connection / Couldn't Connect to Server</p>
              <button onClick={toggleChangeIpAddressState}>Change Ip Address</button>
              <button onClick={connectServer}>Connect to Server</button>
            </div>
            
          </>
          
        }
      </div>

      <div className="button-array">
        {Array(3).fill("").map((_, i) => (
          <div className="button-row" key={i}>
            {Array(8).fill(_).map((_, k) => {
              const buttonNumber = i * 8 + k; 
              return (
                <button key={k} className={currentActiveButton == buttonNumber ? "active-button" : "non-active-button"} onClick={(_) => {invoke("send_byte_to_server", {ipAddress: currentIpAddress, ipPort: currentPort, pressedButton: String(buttonNumber)})}}>
                  {buttonNumber + 1}
                </button>
              );
            })}
          </div>
        ))}

      </div>
      
      

    </main>
  );
}

export default App;
