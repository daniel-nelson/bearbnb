import type { ApplianceTypesEnum, BathOrShowerStylesEnum, BedTypesEnum, PlaceStylesEnum, RoomTypesEnum } from '../api/enums'

// Records, so a value added to a database enum fails to compile until it is named

export const PLACE_STYLE_LABELS: Record<PlaceStylesEnum, string> = {
  cabin: 'Cabin',
  cave: 'Cave',
  cottage: 'Cottage',
  dump: 'Dump',
  lean_to: 'Lean-to',
  tent: 'Tent',
  treehouse: 'Treehouse',
}

export const ROOM_TYPE_LABELS: Record<RoomTypesEnum, string> = {
  Bathroom: 'Bathroom',
  Bedroom: 'Bedroom',
  Den: 'Den',
  Kitchen: 'Kitchen',
  LivingRoom: 'Living room',
}

export const BATH_OR_SHOWER_STYLE_LABELS: Record<BathOrShowerStylesEnum, string> = {
  bath: 'Bath',
  bath_and_shower: 'Bath and shower',
  none: 'None',
  shower: 'Shower',
}

export const BED_TYPE_LABELS: Record<BedTypesEnum, string> = {
  bunk: 'Bunk',
  cot: 'Cot',
  king: 'King',
  queen: 'Queen',
  sofabed: 'Sofa bed',
  twin: 'Twin',
}

export const APPLIANCE_LABELS: Record<ApplianceTypesEnum, string> = {
  dishwasher: 'Dishwasher',
  microwave: 'Microwave',
  oven: 'Oven',
  stove: 'Stove',
}
