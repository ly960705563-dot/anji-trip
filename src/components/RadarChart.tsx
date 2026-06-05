import { useEffect, useRef } from 'react'
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  type ChartData,
  type ChartOptions,
} from 'chart.js'
import { Radar } from 'react-chartjs-2'

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend)

export default function RadarChart() {
  const chartRef = useRef<ChartJS<'radar'> | null>(null)

  const data: ChartData<'radar'> = {
    labels: ['执行力', '饮食控制', '情绪稳定', '代谢改善', '沟通配合', '体态改善'],
    datasets: [
      {
        label: '能力维度',
        data: [90, 85, 75, 88, 95, 92],
        backgroundColor: 'rgba(59, 130, 246, 0.4)',
        borderColor: 'rgba(96, 165, 250, 1)',
        pointBackgroundColor: 'rgba(255, 255, 255, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(96, 165, 250, 1)',
      },
    ],
  }

  const options: ChartOptions<'radar'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        angleLines: { color: 'rgba(255, 255, 255, 0.2)' },
        grid: { color: 'rgba(255, 255, 255, 0.2)' },
        pointLabels: {
          color: 'rgba(255, 255, 255, 0.8)',
          font: { size: 10, family: "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif" },
        },
        ticks: { display: false },
        suggestedMin: 0,
        suggestedMax: 100,
      },
    },
    plugins: {
      legend: { display: false },
    },
  }

  useEffect(() => {
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy()
      }
    }
  }, [])

  return (
    <div className="w-full max-w-[200px] mx-auto">
      <Radar ref={chartRef} data={data} options={options} />
    </div>
  )
}
