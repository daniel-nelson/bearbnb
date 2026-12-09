import type { PlaceForVisitors } from '../api/backend/generated'

type Room = PlaceForVisitors['rooms'][number]

export function RoomCard({ room }: { room: Room }) {
  const details = roomDetails(room)

  return (
    <li className="border-line border bg-white p-4">
      <p className="text-muted text-sm font-medium tracking-[0.12em] uppercase">{room.displayType}</p>
      <h3 className="mt-2 text-xl font-semibold break-words">{room.title}</h3>
      {details.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {details.map((detail, index) => (
            <li className="border-line bg-surface text-ink-soft border px-3 py-2 text-sm" key={index}>
              {detail}
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

// `room` is a union discriminated by `type`, so a new Room type fails to compile here
function roomDetails(room: Room): string[] {
  switch (room.type) {
    case 'Kitchen':
      return room.appliances.map(appliance => appliance.label)
    case 'Bedroom':
      return room.bedTypes.map(bedType => bedType.label)
    case 'Bathroom':
      return [room.bathOrShowerStyle.label]
    case 'Den':
    case 'LivingRoom':
      return []
    default: {
      const _never: never = room
      throw new Error(`Unhandled room type: ${String(_never)}`)
    }
  }
}
