import { UserRound } from "lucide-react";

export default function Avatar({ picture, size = 40 }: { picture?: string | null; size?: number }) {
  return (
    <span style={{ width: size, height: size }}
      className="grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary-950 text-primary-300 ring-2 ring-primary/40">
      {picture
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={picture} referrerPolicy="no-referrer" alt="" className="size-full object-cover" />
        : <UserRound size={size * 0.55} />}
    </span>
  );
}
