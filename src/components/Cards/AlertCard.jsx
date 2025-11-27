import { getSeverityColor, getAnomalyTypeText } from '../Common/helpers';

const AlertCard = ({ alert, onDismiss }) => {
  const severityColor = getSeverityColor(alert.severity);
  const anomalyTypeText = getAnomalyTypeText(alert.type);

  return (
    <div
      className="bg-white p-4 rounded-xl shadow border-l-4"
      style={{ borderLeftColor: severityColor }}
    >
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="font-semibold text-gray-800">{anomalyTypeText}</h3>
          <p className="text-sm text-gray-600">Detected: {alert.detectedAt}</p>
        </div>
        <span
          className="px-2 py-1 rounded-full text-xs font-medium text-white"
          style={{ backgroundColor: severityColor }}
        >
          {alert.severity.toUpperCase()}
        </span>
      </div>

      <div className="text-sm text-gray-600 mb-3">
        {alert.tankId && <p>Tank: {alert.tankId}</p>}
        {alert.vehicleId && <p>Vehicle: {alert.vehicleId}</p>}
        <p>Amount: {alert.amount} L</p>
      </div>

      {!alert.resolved && (
        <div className="flex justify-end">
          <button
            className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
            onClick={() => onDismiss(alert.id)}
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};

export default AlertCard;