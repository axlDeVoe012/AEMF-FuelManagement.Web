import * as signalR from "@microsoft/signalr";

let connection = null;

export const startVehicleHubConnection = (onCreated, onUpdated, onDeleted) => {
  connection = new signalR.HubConnectionBuilder()
    .withUrl("https://localhost:7096/vehicleHub") // Adjust to your backend port and URL
    .withAutomaticReconnect()
    .build();

  connection
    .start()
    .then(() => {
      console.log("SignalR connected.");

      connection.on("VehicleCreated", onCreated);
      connection.on("VehicleUpdated", onUpdated);
      connection.on("VehicleDeleted", onDeleted);
    })
    .catch((err) => console.error("SignalR connection failed: ", err));
};

export const stopVehicleHubConnection = () => {
  if (connection) {
    connection.stop();
  }
};
