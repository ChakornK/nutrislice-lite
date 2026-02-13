import { createResource, createSignal, For, Show } from "solid-js";
import { MdRoundLocation_on } from "solid-icons/md";
import { A, useParams } from "@solidjs/router";
import { Dishes, Schools } from "~/lib/types";

export default function LocationHome() {
  const { org, location } = useParams();

  const [tabIndex, setTabIndex] = createSignal(0);

  const [schoolsData] = createResource<Schools>(async () => {
    const res = await fetch(`${import.meta.env.VITE_API_URL.replace(/\/$/, "")}/${org}/menu/api/schools`);
    return res.json();
  });
  const [dishesData] = createResource<Dishes, Schools, unknown>(schoolsData, async () => {
    const now = new Date();
    if (!schoolsData()) return {} as Dishes;
    const menuSlug = schoolsData()!.find((l) => l.slug === location)!.active_menu_types[tabIndex()].slug;
    const res = await fetch(
      `${import.meta.env.VITE_API_URL.replace(/\/$/, "")}/${org}/menu/api/weeks/school/${location}/menu-type/${menuSlug}/${now.getFullYear()}/${(now.getMonth() + 1).toString().padStart(2, "0")}/${now.getDate().toString().padStart(2, "0")}`,
    );
    return res.json();
  });

  return (
    <main class="min-h-dvh flex flex-col items-center justify-center gap-2 p-8 text-center text-gray-700">
      <Show when={dishesData.loading}>
        <p>Loading...</p>
      </Show>
      <Show when={dishesData()}>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <For each={Object.entries(dishesData()!.days[0].menu_info).sort(([, a], [, b]) => a.position - b.position)}>
            {([categoryId, category]) => (
              <div class="flex flex-col gap-2">
                <h2 class="text-lg font-medium">{category.section_options.display_name}</h2>
                <div class="flex flex-col gap-2">
                  <For each={dishesData()!.days[0].menu_items.filter((i) => i.menu_id === +categoryId)}>
                    {({ food }) =>
                      food && (
                        <div class="flex overflow-clip rounded-lg border border-gray-200 p-4 text-left">
                          <h3 class="text-sm font-medium">{food.name}</h3>
                        </div>
                      )
                    }
                  </For>
                </div>
              </div>
            )}
          </For>
        </div>
      </Show>
    </main>
  );
}
