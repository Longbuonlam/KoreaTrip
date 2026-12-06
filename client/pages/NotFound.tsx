import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-6 py-28 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-persimmon-soft text-persimmon">
        <Compass className="h-8 w-8" />
      </span>
      <h1 className="mt-6 text-3xl font-bold">Wrong turn in Seoul</h1>
      <p className="mt-2 text-muted-foreground">We couldn't find that page. Let's get you back on the route.</p>
      <Button asChild className="mt-6 rounded-full">
        <Link to="/">Back to budget</Link>
      </Button>
    </div>
  );
}
