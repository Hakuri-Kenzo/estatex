import { Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/states";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[90rem] px-5 pt-16 md:px-10">
      <Empty icon={Compass} title="There is no page at this address" body="The link may be old or mistyped.">
        <ButtonLink href="/properties/">Browse homes</ButtonLink>
        <ButtonLink href="/" look="outline">Go to the homepage</ButtonLink>
      </Empty>
    </div>
  );
}
