import React from 'react';

const RecentActivity = () => {
  const activities = [
    {
      id: 1,
      type: 'analysis',
      title: 'Pattern Analysis Complete',
      description: 'kolam_sample_047.jpg',
      time: '2 minutes ago',
      icon: 'check_circle',
      iconColor: 'text-tertiary',
      bgColor: 'bg-tertiary/10'
    },
    {
      id: 2,
      type: 'model',
      title: 'Model Updated',
      description: 'SymmetryNet v2.1 deployed',
      time: '15 minutes ago',
      icon: 'upgrade',
      iconColor: 'text-primary',
      bgColor: 'bg-primary/10'
    },
    {
      id: 3,
      type: 'export',
      title: 'Dataset Exported',
      description: '1,247 patterns exported',
      time: '1 hour ago',
      icon: 'download_done',
      iconColor: 'text-secondary',
      bgColor: 'bg-secondary/10'
    },
    {
      id: 4,
      type: 'sync',
      title: 'Cloud Sync Complete',
      description: 'All models synchronized',
      time: '2 hours ago',
      icon: 'cloud_done',
      iconColor: 'text-tertiary',
      bgColor: 'bg-tertiary/10'
    },
    {
      id: 5,
      type: 'warning',
      title: 'Anomaly Detected',
      description: 'Pattern complexity threshold',
      time: '3 hours ago',
      icon: 'warning',
      iconColor: 'text-error',
      bgColor: 'bg-error/10'
    },
    {
      id: 6,
      type: 'analysis',
      title: 'Batch Processing Done',
      description: '50 patterns analyzed',
      time: '5 hours ago',
      icon: 'task_alt',
      iconColor: 'text-tertiary',
      bgColor: 'bg-tertiary/10'
    }
  ];

  return (
    <section className="glass-panel rounded-2xl p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-headline-md text-on-surface">Recent Activity</h2>
        <button className="p-2 hover:bg-surface-container-high rounded-xl transition-colors">
          <span className="material-symbols-outlined text-outline">more_vert</span>
        </button>
      </div>

      {/* Activity Timeline */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {activities.map((activity, index) => (
          <div key={activity.id} className="relative">
            {/* Timeline Line */}
            {index < activities.length - 1 && (
              <div className="absolute left-6 top-12 bottom-0 w-px bg-outline-variant"></div>
            )}

            {/* Activity Item */}
            <div className="flex gap-3 group cursor-pointer">
              {/* Icon */}
              <div className={`w-12 h-12 rounded-xl ${activity.bgColor} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                <span className={`material-symbols-outlined ${activity.iconColor}`}>
                  {activity.icon}
                </span>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <h3 className="font-label-md text-on-surface truncate group-hover:text-primary transition-colors">
                  {activity.title}
                </h3>
                <p className="font-body-md text-outline truncate">
                  {activity.description}
                </p>
                <p className="font-label-sm text-outline mt-1">
                  {activity.time}
                </p>
              </div>

              {/* Arrow */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="material-symbols-outlined text-outline">chevron_right</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* View All Button */}
      <button className="mt-4 w-full py-3 bg-surface-container hover:bg-surface-container-high rounded-xl font-label-md text-primary transition-colors">
        View All Activity
      </button>
    </section>
  );
};

export default RecentActivity;
