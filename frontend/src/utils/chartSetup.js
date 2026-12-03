import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

// Register Chart.js components once for entire app
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const defaultLineOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false,
  },
  plugins: {
    legend: {
      position: 'top',
      align: 'end',
      labels: {
        usePointStyle: true,
        pointStyle: 'circle',
        boxWidth: 8,
        boxHeight: 8,
        padding: 14,
        font: { family: "'Inter', system-ui, sans-serif", size: 11, weight: '600' },
        color: '#94A3B8',
      },
    },
    tooltip: {
      backgroundColor: '#09101E',
      titleColor: '#F8FAFC',
      bodyColor: '#CBD5E1',
      borderColor: 'rgba(16, 185, 129, 0.35)',
      borderWidth: 1,
      padding: 12,
      cornerRadius: 10,
      displayColors: true,
      titleFont: { family: "'Inter', sans-serif", size: 12, weight: '700' },
      bodyFont: { family: "'JetBrains Mono', monospace", size: 11 },
    },
  },
  elements: {
    point: {
      radius: 3,
      hoverRadius: 6,
      hitRadius: 12,
      borderWidth: 2,
    },
    line: {
      borderWidth: 2.2,
    },
  },
  scales: {
    x: {
      grid: { display: false },
      border: { color: 'rgba(30, 41, 59, 0.7)' },
      ticks: {
        color: '#94A3B8',
        autoSkip: true,
        maxTicksLimit: 8,
        maxRotation: 0,
        font: { family: "'JetBrains Mono', monospace", size: 10 },
      },
    },
    y: {
      beginAtZero: true,
      grid: {
        color: 'rgba(30, 41, 59, 0.55)',
        drawBorder: false,
      },
      border: { display: false },
      ticks: {
        color: '#94A3B8',
        font: { family: "'JetBrains Mono', monospace", size: 10 },
      },
    },
  },
};

export const defaultBarOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false,
  },
  plugins: {
    legend: {
      position: 'top',
      align: 'end',
      labels: {
        usePointStyle: true,
        pointStyle: 'rectRounded',
        boxWidth: 10,
        boxHeight: 10,
        padding: 14,
        font: { family: "'Inter', system-ui, sans-serif", size: 11, weight: '600' },
        color: '#94A3B8',
      },
    },
    tooltip: {
      backgroundColor: '#09101E',
      titleColor: '#F8FAFC',
      bodyColor: '#CBD5E1',
      borderColor: 'rgba(6, 182, 212, 0.35)',
      borderWidth: 1,
      padding: 12,
      cornerRadius: 10,
      titleFont: { family: "'Inter', sans-serif", size: 12, weight: '700' },
      bodyFont: { family: "'JetBrains Mono', monospace", size: 11 },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      border: { color: 'rgba(30, 41, 59, 0.7)' },
      ticks: {
        color: '#94A3B8',
        autoSkip: true,
        maxRotation: 0,
        font: { family: "'Inter', sans-serif", size: 10, weight: '500' },
      },
    },
    y: {
      beginAtZero: true,
      grid: {
        color: 'rgba(30, 41, 59, 0.55)',
        drawBorder: false,
      },
      border: { display: false },
      ticks: {
        color: '#94A3B8',
        font: { family: "'JetBrains Mono', monospace", size: 10 },
      },
    },
  },
};

export const dualBarOptions = {
  ...defaultBarOptions,
  scales: {
    x: defaultBarOptions.scales.x,
    y: {
      type: 'linear',
      display: true,
      position: 'left',
      beginAtZero: true,
      grid: {
        color: 'rgba(30, 41, 59, 0.55)',
        drawBorder: false,
      },
      border: { display: false },
      ticks: {
        color: '#34D399',
        font: { family: "'JetBrains Mono', monospace", size: 10 },
      },
      title: {
        display: true,
        text: 'Electricity (kWh)',
        color: '#34D399',
        font: { family: "'Inter', sans-serif", size: 10, weight: '600' },
      },
    },
    y1: {
      type: 'linear',
      display: true,
      position: 'right',
      beginAtZero: true,
      grid: {
        drawOnChartArea: false,
      },
      border: { display: false },
      ticks: {
        color: '#22D3EE',
        font: { family: "'JetBrains Mono', monospace", size: 10 },
      },
      title: {
        display: true,
        text: 'Water (kL)',
        color: '#22D3EE',
        font: { family: "'Inter', sans-serif", size: 10, weight: '600' },
      },
    },
  },
};

export const dualLineOptions = {
  ...defaultLineOptions,
  scales: {
    x: defaultLineOptions.scales.x,
    y: {
      type: 'linear',
      display: true,
      position: 'left',
      beginAtZero: true,
      grid: {
        color: 'rgba(30, 41, 59, 0.55)',
        drawBorder: false,
      },
      border: { display: false },
      ticks: {
        color: '#34D399',
        font: { family: "'JetBrains Mono', monospace", size: 10 },
      },
      title: {
        display: true,
        text: 'Electricity (kWh)',
        color: '#34D399',
        font: { family: "'Inter', sans-serif", size: 10, weight: '600' },
      },
    },
    y1: {
      type: 'linear',
      display: true,
      position: 'right',
      beginAtZero: true,
      grid: {
        drawOnChartArea: false,
      },
      border: { display: false },
      ticks: {
        color: '#22D3EE',
        font: { family: "'JetBrains Mono', monospace", size: 10 },
      },
      title: {
        display: true,
        text: 'Water (kL)',
        color: '#22D3EE',
        font: { family: "'Inter', sans-serif", size: 10, weight: '600' },
      },
    },
  },
};

export function withChartTheme(baseOptions, isDark = true) {
  if (isDark) return baseOptions;

  const clone = {
    ...baseOptions,
    plugins: {
      ...(baseOptions.plugins || {}),
      legend: baseOptions.plugins?.legend
        ? {
            ...baseOptions.plugins.legend,
            labels: {
              ...(baseOptions.plugins.legend.labels || {}),
              color: '#334155',
            },
          }
        : undefined,
      tooltip: baseOptions.plugins?.tooltip
        ? {
            ...baseOptions.plugins.tooltip,
            backgroundColor: '#FFFFFF',
            titleColor: '#0F172A',
            bodyColor: '#334155',
            borderColor: '#CBD5E1',
          }
        : undefined,
    },
    scales: { ...(baseOptions.scales || {}) },
  };

  for (const key of Object.keys(clone.scales)) {
    const sc = clone.scales[key];
    const nextSc = { ...sc };
    if (sc.border) {
      nextSc.border = { ...sc.border, color: 'rgba(203, 213, 225, 0.9)' };
    }
    if (sc.grid && sc.grid.display !== false && sc.grid.drawOnChartArea !== false) {
      nextSc.grid = { ...sc.grid, color: 'rgba(203, 213, 225, 0.65)' };
    }
    if (sc.ticks) {
      let tickColor = '#475569';
      if (key === 'yElec') tickColor = '#059669';
      if (key === 'yWater') tickColor = '#0891B2';
      nextSc.ticks = { ...sc.ticks, color: tickColor };
    }
    if (sc.title) {
      let titleColor = '#334155';
      if (key === 'yElec') titleColor = '#059669';
      if (key === 'yWater') titleColor = '#0891B2';
      nextSc.title = { ...sc.title, color: titleColor };
    }
    clone.scales[key] = nextSc;
  }

  return clone;
}
