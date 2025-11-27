import { useState, useEffect, useRef } from "react";
import * as signalR from "@microsoft/signalr";

const API_BASE_URL = "https://localhost:7096";

const useSignalR = (hubUrl) => {
  const [connection, setConnection] = useState(null);
  const [connectionId, setConnectionId] = useState(null);
  const connectionRef = useRef(connection);
  connectionRef.current = connection;

  useEffect(() => {
    if (!hubUrl) return;

    const fullHubUrl = hubUrl.startsWith("https")
      ? hubUrl
      : `${API_BASE_URL}${hubUrl}`;

    const newConnection = new signalR.HubConnectionBuilder()
      .withUrl(fullHubUrl)
      .withAutomaticReconnect()
      .build();

    setConnection(newConnection);

    return () => {
      if (connectionRef.current) {
        connectionRef.current
          .stop()
          .catch((err) =>
            console.error("Error stopping SignalR connection: ", err)
          );
      }
    };
  }, [hubUrl]);

  useEffect(() => {
    if (
      connection &&
      connection.state === signalR.HubConnectionState.Disconnected
    ) {
      connection
        .start()
        .then(() => {
          console.log("SignalR Connected.");
          setConnectionId(connection.connectionId);

          connection.onreconnected((id) => {
            console.log("SignalR Reconnected.");
            setConnectionId(id);
          });
        })
        .catch((err) => console.error("SignalR Connection Error: ", err));
    }
  }, [connection]);

  return { connection, connectionId };
};

export default useSignalR;
