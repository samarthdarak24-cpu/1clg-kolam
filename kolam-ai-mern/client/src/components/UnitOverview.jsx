import React from 'react';

const UnitOverview = () => {
  const metrics = [
    {
      id: 'inference',
      title: 'Inference Speed',
      value: '47ms',
      change: '+12%',
      trend: 'up',
      icon: 'speed',
      color: 'primary',
      description: 'Average processing time'
    },
    {
      id: 'accuracy',
      title: 'Pattern Accuracy',
      value: '98.4%',
      change: '+2.1%',
      trend: 'up',
      icon: 'target',
      color: 'tertiary',
      description: 'Model confidence score'
    },
    {
      id: 'gpu',
      title: 'GPU Utilization',
      value: '67%',
      change: '-5%',
      trend: 'down',
      icon: 'memory',
      color: 'secondary',
      description: 'Current resource usage'
    }
  ];

  const getColorClasses = (color) => {
    const colorMap = {
      primary: {
        gradient: 'from-primary to-primary-container',
        bg: 'bg-primary/10',
        text: 'text-primary',
        border: 'border-primary/20'
      },
      tertiary: {
        gradient: 'from-tertiary to-tertiary-container',
        bg: 'bg-tertiary/10',
        text: 'text-tertiary',
        border: 'border-tertiary/20'
      },
      secondary: {
        gradient: 'from-secondary to-secondary-container',
        bg: 'bg-secondary/10',
        text: 'text-secondary',
        border: 'border-secondary/20'
      }
    };
    return colorMap[color] || colorMap.primary;
  };

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-headline-md text-on-surface">Unit Overview</h2>
        <div className="flex items-center gap-2">
          <span className="font-label-sm text-outline">Last 24h</span>
          <button className="p-2 hover:bg-surface-container-high rounded-xl transition-colors">
            <span className="material-symbols-outlined text-outline">expand_more</span>
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-3 gap-4">
        {metrics.map((metric) => {
          const colors = getColorClasses(metric.color);
          return (
            <div
              key={metric.id}
              className="glass-panel p-6 rounded-2xl hover:shadow-lg transition-all group relative overflow-hidden"
            >
              {/* Background Gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-0 group-hover:opacity-5 transition-opacity`}></div>

              <div className="relative z-10">
                {/* Icon */}
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors.gradient} flex items-center justify-center shadow-md mb-4`}>
                  <span className="material-symbols-outlined text-white text-xl">
                    {metric.icon}
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-label-md text-outline mb-2">{metric.title}</h3>

                {/* Value and Change */}
                <div className="flex items-end justify-between mb-2">
                  <span className="font-display-lg text-on-surface">{metric.value}</span>
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-lg ${colors.bg}`}>
                    <span className={`material-symbols-outlined text-sm ${colors.text}`}>
                      {metric.trend === 'up' ? 'trending_up' : 'trending_down'}
                    </span>
                    <span className={`font-label-sm ${colors.text}`}>{metric.change}</span>
                  </div>
                </div>

                {/* Description */}
                <p className="font-body-md text-outline">{metric.description}</p>

                {/* Progress Bar */}
                <div className="mt-4 h-1 bg-surface-container rounded-full overflow-hidden">
                  <div 
                    className={`h-full bg-gradient-to-r ${colors.gradient} transition-all duration-500`}
                    style={{ width: metric.id === 'gpu' ? metric.value : '100%' }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default UnitOverview;
