import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, ImagePlus, Plus } from "lucide-react";
import { z } from "zod";
import { Phone, TopBar } from "@/components/app/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "Report a Scam — FinShield AI" },
      {
        name: "description",
        content:
          "Report fake SMS, phishing sites and fraudulent payment requests to help protect other users.",
      },
      { property: "og:title", content: "Report a Scam — FinShield AI" },
      {
        property: "og:description",
        content: "Submit a scam report and help the community stay safe.",
      },
    ],
  }),
  component: ReportScam,
});

const schema = z.object({
  title: z.string().trim().min(3, "Add a short scam title").max(100),
  description: z.string().trim().min(10, "Describe what happened (min 10 characters)").max(1000),
});

function ReportScam() {
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({});
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <Phone>
        <TopBar title="Report Scam" />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
          <CheckCircle2 className="size-14 text-success" />
          <h2 className="text-lg font-bold">Report submitted</h2>
          <p className="text-sm text-muted-foreground">
            Thanks for helping protect the community. Our team will review your report shortly.
          </p>
          <Button variant="outline" onClick={() => setSent(false)}>
            Submit another report
          </Button>
        </div>
      </Phone>
    );
  }

  return (
    <Phone>
      <TopBar title="Report Scam" />
      <form
        className="flex-1 space-y-4 px-4 py-5"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const parsed = schema.safeParse({
            title: String(data.get("title") ?? ""),
            description: String(data.get("description") ?? ""),
          });
          if (!parsed.success) {
            const next: Record<string, string> = {};
            for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
            setErrors(next);
            return;
          }
          setErrors({});
          setSent(true);
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="title">Scam Title</Label>
          <Input id="title" name="title" placeholder="Fake Bank SMS" maxLength={100} />
          {errors.title ? <p className="text-sm text-danger">{errors.title}</p> : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            name="description"
            rows={5}
            maxLength={1000}
            placeholder="I received a fake SMS claiming my account will be blocked and asked me to click on a link…"
          />
          {errors.description ? <p className="text-sm text-danger">{errors.description}</p> : null}
        </div>

        <div className="space-y-1.5">
          <Label>Upload Screenshot (Optional)</Label>
          <div className="flex gap-3">
            <div className="grid h-24 w-24 place-items-center rounded-xl border bg-muted text-muted-foreground">
              <ImagePlus className="size-6" />
            </div>
            <label className="grid h-24 w-24 cursor-pointer place-items-center rounded-xl border border-dashed text-muted-foreground transition-colors hover:bg-accent">
              <span className="flex flex-col items-center gap-1 text-xs">
                <Plus className="size-5" /> Upload
              </span>
              <input type="file" accept="image/*" className="hidden" />
            </label>
          </div>
        </div>

        <Button type="submit" variant="destructive" className="w-full">
          Submit Report
        </Button>
      </form>
    </Phone>
  );
}
