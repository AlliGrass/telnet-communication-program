use tokio::net::TcpStream;
use std::io;


use tauri::{AppHandle, Emitter};

// check server connection
#[tauri::command]
async fn check_connection(ip_address: String, ip_port: String) -> bool {
    let connection_string = ip_address + ":" + &ip_port;
    match TcpStream::connect(connection_string).await {
        Ok(_) => {
            true
        },
        Err(_) => {
            false
        }
    }
}

// connect to the server and read bytes to frontend
#[tauri::command]
async fn connect_to_server(ip_address: String, ip_port: String, app_handle: AppHandle) {
    let connection_string = ip_address + ":" + &ip_port;
    let connection = TcpStream::connect(connection_string).await.unwrap();
    let mut data = vec![0;1024]; // buffer
    let mut last_received_byte = 0;
    loop {
        // wait to be able to read the connection before continuing the loop
        let _ = connection.readable().await;
        match connection.try_read(&mut data) {
            Ok(n) => {
                data.truncate(n);
                println!("Received: {:?}", data);
                if data[0] != last_received_byte { // if byte is different from last byte, send to front end
                    println!("unmatching: {:?}", last_received_byte);
                    last_received_byte = data[0];
                    let _ = app_handle.emit("connection-communication", last_received_byte)
                        .map_err(|e| format!("Failed to emit event: {}", e));
                }
            },
            Err(ref e) if e.kind() == io::ErrorKind::WouldBlock => {
                continue;
            },
            Err(_) => {
                return;
            }
        }
    }
}

// connect to the server and write to send a byte
#[tauri::command]
async fn send_byte_to_server(ip_address: String, ip_port: String, pressed_button: String) {
    let connection_string = ip_address + ":" + &ip_port;
    let connection = TcpStream::connect(connection_string).await.unwrap();
    loop {
        let _ = connection.writable().await;
        let sending_byte: [u8; 3] = [72, 66, (pressed_button).parse().unwrap()];
        match connection.try_write(&sending_byte) {
            Ok(_) => {
                return;
            }
            Err(ref e) if e.kind() == io::ErrorKind::WouldBlock => {
                continue;
            }
            Err(_) => {
                return;
            }
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![check_connection, connect_to_server, send_byte_to_server])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
