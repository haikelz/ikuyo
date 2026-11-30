<script lang="ts">
import { Button } from "@ikuyo/ui/button";
import { ArrowLeftIcon } from "lucide-svelte";

let { label } = $props<{ label: string }>();

function dismiss() {
  history.back();
}
</script>

<Button
  type="button"
  variant="outline"
  size="icon-sm"
  aria-label={label}
  onclick={dismiss}
>
  <ArrowLeftIcon class="text-center" />
</Button>
