"use client";

export default function EventsError({ reset }: { reset: () => void }) {
  return <div role="alert" className="py-24 text-center">
    <h1 className="text-xl font-semibold">Couldn’t load events</h1>
    <button onClick={reset} className="mt-4 rounded-full bg-primary px-6 py-3 text-black">Try again</button>
  </div>;
}
