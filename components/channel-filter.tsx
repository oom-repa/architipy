"use client";

import { useRouter } from "next/navigation";
import { leadsUrl } from "@/lib/lead-filters";

/** Výběr kanálu nad seznamem poptávek; hned po změně přefiltruje, filtr stavu zůstane. */
export function ChannelFilter({ channels, kanal, stav }: { channels: string[]; kanal?: string; stav?: string }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-2.5">
      <label htmlFor="kanal" className="text-muted">
        Kanál
      </label>
      <select
        id="kanal"
        value={kanal ?? ""}
        onChange={(event) => router.push(leadsUrl({ stav, kanal: event.target.value }), { scroll: false })}
        className="input w-auto text-[15px]"
      >
        <option value="">Všechny</option>
        {channels.map((channel) => (
          <option key={channel}>{channel}</option>
        ))}
      </select>
    </div>
  );
}
