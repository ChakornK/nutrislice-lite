import { createResource, For, Show, Suspense } from "solid-js";
import { MdRoundLocation_on } from "solid-icons/md";
import { A, useParams } from "@solidjs/router";
import { Schools } from "~/lib/types";

export default function OrgHome() {
  const { org } = useParams();

  const [locationsData] = createResource<Schools>(async () => {
    const res = await fetch(`${import.meta.env.VITE_API_URL.replace(/\/$/, "")}/${org}/menu/api/schools`);
    return res.json();
  });

  return (
    <main class="min-h-dvh flex flex-col items-center justify-center gap-2 p-8 text-center text-gray-700">
      <Suspense fallback={<p>Loading...</p>}>
        <Show when={locationsData()}>
          <div class="grid grid-cols-1 gap-2 md:grid-cols-2">
            <For each={locationsData()}>
              {(location) => (
                <A href={`/${org}/${location.slug}`} class="flex overflow-clip rounded-lg border border-gray-200 text-left">
                  <img src={location.logo} alt={location.name} class="h-full w-24 shrink-0 object-cover" />
                  <div class="grow overflow-hidden p-4">
                    <h2 class="text-lg font-medium">{location.name}</h2>
                    <div class="flex items-center gap-1 overflow-hidden">
                      <MdRoundLocation_on class="shrink-0" />
                      <p class="overflow-hidden text-ellipsis whitespace-nowrap text-sm">{location.address}</p>
                    </div>
                  </div>
                </A>
              )}
            </For>
          </div>
        </Show>
      </Suspense>
    </main>
  );
}
