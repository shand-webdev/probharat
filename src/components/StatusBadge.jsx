const StatusBadge = ({ status }) => {
  const config = {
    pending: {
      label: '🟡 Under Review',
      bgColor: 'bg-yellow-100',
      textColor: 'text-yellow-800',
      borderColor: 'border-yellow-200'
    },
    approved: {
      label: '✅ Live',
      bgColor: 'bg-green-100',
      textColor: 'text-green-800',
      borderColor: 'border-green-200'
    },
    changes_requested: {
      label: '💬 Changes Requested',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-800',
      borderColor: 'border-blue-200'
    },
    rejected: {
      label: '❌ Rejected',
      bgColor: 'bg-red-100',
      textColor: 'text-red-800',
      borderColor: 'border-red-200'
    }
  };

  const badge = config[status] || config.pending;

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${badge.bgColor} ${badge.textColor} ${badge.borderColor}`}>
      {badge.label}
    </span>
  );
};

export default StatusBadge;