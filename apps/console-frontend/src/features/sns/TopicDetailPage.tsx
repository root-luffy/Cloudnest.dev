import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Bell, Send } from "lucide-react";
import { useTopicAttributes, usePublish } from "./hooks";
import { useDeleteResource } from "@/hooks/useResource";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorState } from "@/components/data/ErrorState";
import { Skeleton } from "@/components/data/Skeleton";
import { JsonViewer } from "@/components/data/JsonViewer";
import { ConfirmDeleteButton } from "@/components/data/ConfirmDeleteButton";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { lastSegment } from "@/lib/format";

export function TopicDetailPage() {
  const { id = "" } = useParams();
  const topicArn = decodeURIComponent(id);
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [subject, setSubject] = useState("");

  const attrs = useTopicAttributes(topicArn);
  const publish = usePublish(topicArn);
  const del = useDeleteResource("sns", "topics", {
    label: "Topic",
    onSuccess: () => navigate("/services/sns/topics"),
  });

  const publishTab = (
    <div className="max-w-2xl space-y-3">
      <div>
        <Label htmlFor="subject">Subject (optional)</Label>
        <Input
          id="subject"
          value={subject}
          placeholder="Notification subject"
          onChange={(e) => setSubject(e.target.value)}
        />
      </div>
      <div>
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          rows={6}
          value={message}
          placeholder="Message to publish…"
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>
      <Button
        variant="primary"
        loading={publish.isPending}
        disabled={!message.trim()}
        onClick={() =>
          publish.mutate(
            { message, subject },
            { onSuccess: () => setMessage("") },
          )
        }
      >
        <Send className="h-4 w-4" /> Publish message
      </Button>
    </div>
  );

  const attrsTab = attrs.isLoading ? (
    <Skeleton className="h-32 w-full" />
  ) : attrs.isError ? (
    <ErrorState error={attrs.error} onRetry={() => attrs.refetch()} />
  ) : (
    <JsonViewer data={attrs.data} />
  );

  return (
    <div>
      <PageHeader serviceId="sns"
        icon={<Bell className="h-6 w-6 text-textSecondary" />}
        title={lastSegment(topicArn, ":")}
        description="SNS topic"
        actions={
          <ConfirmDeleteButton
            label="Delete topic"
            title="Delete topic?"
            description={<>Delete {lastSegment(topicArn, ":")}?</>}
            loading={del.isPending}
            onConfirm={() => del.mutate(topicArn)}
          />
        }
      />

      <Tabs
        items={[
          { value: "publish", label: "Publish message", content: publishTab },
          { value: "attrs", label: "Attributes", content: attrsTab },
        ]}
      />
    </div>
  );
}

export default TopicDetailPage;
