import * as signalR from "@microsoft/signalr";
import { LogLevel } from "@microsoft/signalr";

export const connection = new signalR.HubConnectionBuilder()
  .withUrl("http://localhost:5036/plchub")
  .withAutomaticReconnect()
  .configureLogging(LogLevel.Information)
  .build();

connection.start()
    .then(() => console.log("✅ SignalR Connected!"))
    .catch(err => console.error("❌ SignalR Connection Error: ", err));