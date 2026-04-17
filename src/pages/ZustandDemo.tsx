import { useStore } from "@/store/store"

export default function ZustandDemo() {
  const { count, inc, dec } = useStore()

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <span className="text-2xl">{count}</span>
      <div className="flex gap-4">
        <button
          onClick={inc}
          className="px-4 py-2 bg-black text-white rounded"
        >
          +
        </button>

        <button
          onClick={dec}
          className="px-4 py-2 bg-gray-300 rounded"
        >
          -
        </button>
      </div>
    </div>
  )
}