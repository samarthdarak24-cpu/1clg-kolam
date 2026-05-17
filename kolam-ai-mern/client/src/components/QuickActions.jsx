import React from 'react';

const QuickActions = ({ onNewAnalysis }) => {
  const actions = [
    {
      id: 'inference',
      title: 'Inference Sandbox',
      description: 'Test models with live data',
      icon: 'science',
      color: 'primary',
      badge: 'Active'
    },
    {
      id: 'export',
      title: 'Anomaly Export',
      description: 'Download flagged patterns',
      icon: 'download',
      color: 'tertiary',
      badge: '12 Ready'
    },
    {
      id: 'sync',
      title: 'Global Sync',
      description: 'Push to cloud repository',
      icon: 'cloud_sync',
      color: 'secondary',
      badge: 'Idle'
    },
    {
      id: 'kill',
      title: 'Kill Switch',
      description: 'Emergency model shutdown',
      icon: 'power_settings_new',
      color: 'error',
      badge: 'Armed'
    }
  ];

  const getColorClasses = (color) => {
    const colorMap = {
      primary: 'from-primary to-primary-container',
      tertiary: 'from-tertiary to-tertiary-container',
      secondary: 'from-secondary to-secondary-container',
      error: 'from-error to-error-container'
    };
    return colorMap[color] || colorMap.primary;
  };

  const getBadgeColor = (color) => {
    const colorMap = {
      primary: 'bg-primary/10 text-primary border-primary/20',
      tertiary: 'bg-tertiary/10 text-tertiary border-tertiary/20',
      secondary: 'bg-secondary/10 text-secondary border-secondary/20',
      error: 'bg-error/10 text-error border-error/20'
    };
    return colorMap[color] || colorMap.primary;
  };

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-headline-md text-on-surface">Quick Actions</h2>
        <button className="font-label-md text-primary hover:text-primary-container transition-colors">
          View All
        </button>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-2 gap-4">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={action.id === 'inference' ? onNewAnalysis : undefined}
            className="glass-panel p-6 rounded-2xl hover:shadow-lg transition-all group text-left relative overflow-hidden"
          >
            {/* Background Gradient */}
            <div className={`absolute inset-0 bg-gradient-to-br ${getColorClasses(action.color)} opacity-0 group-hover:opacity-5 transition-opacity`}></div>
            
            <div className="relative z-10">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getColorClasses(action.color)} flex items-center justify-center shadow-md`}>
                  <span className="material-symbols-outlined text-white text-xl">{action.icon}</span>
                </div>
                <span className={`px-3 py-1 rounded-full border font-label-sm ${getBadgeColor(action.color)}`}>
                  {action.badge}
                </span>
              </div>

              {/* Content */}
              <h3 className="font-headline-md text-on-surface mb-1">{action.title}</h3>
              <p className="font-body-md text-outline">{action.description}</p>

              {/* Arrow Icon */}
              <div className="mt-4 flex justify-end">
                <span className="material-symbols-outlined text-outline group-hover:text-on-surface group-hover:translate-x-1 transition-all">
                  arrow_forward
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};

export default QuickActions;
