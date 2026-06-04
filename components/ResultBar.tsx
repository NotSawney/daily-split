type Props = {
  label: string
  percent: number
  count: number
  isMajority: boolean
}

export default function ResultBar({ label, percent, count, isMajority }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-center text-sm font-medium">
        <span className={isMajority ? 'text-indigo-700 font-semibold' : 'text-gray-600'}>
          {label} {isMajority && '👑'}
        </span>
        <span className={isMajority ? 'text-indigo-700 font-semibold' : 'text-gray-500'}>
          {percent}% <span className="text-gray-400 font-normal">({count})</span>
        </span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${isMajority ? 'bg-indigo-500' : 'bg-gray-300'}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
