import { regionFor } from "@/constant/location.constant";

export type Person = {
  dob?: Date | null; gender?: string; city?: string; area?: string; occupation?: string;
  interests?: string[]; instagramUrl?: string; method?: string; isEmailVerified?: boolean;
};

export type MapGroup = {
  label: string; lat: number; lng: number; total: number;
  areas: Record<string, number>; occupations: Record<string, number>; genders: Record<string, number>;
};

export function locationsReport(people: Person[]) {
  const regions = new Map<string, MapGroup>();
  const areas = new Map<string, number>();
  let missing = 0;
  let unmapped = 0;
  for (const person of people) {
    const { city, area } = person;
    const place = city && area ? city + " / " + area : "Unknown";
    areas.set(place, (areas.get(place) ?? 0) + 1);
    if (!city || !area) { missing++; continue; }
    const region = regionFor(city, area);
    if (!region) { unmapped++; continue; }
    const label = region.name + ", " + city;
    const group: MapGroup = regions.get(label) ?? {
      label, lat: region.lat, lng: region.lng, total: 0, areas: {}, occupations: {}, genders: {},
    };
    group.total++;
    const occupation = person.occupation || "Unknown";
    const gender = person.gender || "Unknown";
    group.areas[area] = (group.areas[area] ?? 0) + 1;
    group.occupations[occupation] = (group.occupations[occupation] ?? 0) + 1;
    group.genders[gender] = (group.genders[gender] ?? 0) + 1;
    regions.set(label, group);
  }
  return {
    groups: [...regions.values()].sort((a,b) => b.total - a.total || a.label.localeCompare(b.label)),
    missing, unmapped, areas: Object.fromEntries(areas),
  };
}
