import { createSignal } from "solid-js";
import { MdRoundArrow_forward } from "solid-icons/md";
import { useNavigate } from "@solidjs/router";

export default function Home() {
  const navigate = useNavigate();
  const [org, setOrg] = createSignal("");

  return (
    <main class="h-dvh flex flex-col items-center justify-center gap-2 p-8 text-center text-gray-700">
      <h1 class="text-3xl font-medium">Nutrislice lite</h1>

      <div class="max-w-80 flex w-full items-center gap-2">
        <input
          type="text"
          class="grow rounded-full border border-gray-400 px-4 py-1 outline-none focus:border-blue-600"
          placeholder="Enter organization ID (e.g. ubc)"
          autocomplete="off"
          value={org()}
          on:input={(e) => setOrg(e.target.value)}
          on:keydown={(e) => {
            if (e.key === "Enter") {
              navigate(`/${org()}`);
            }
          }}
        />
        <button class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white" onClick={() => navigate(`/${org()}`)}>
          <MdRoundArrow_forward />
        </button>
      </div>
    </main>
  );
}
