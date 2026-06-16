import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MessageSquare, Send, RefreshCw, Trash2, Inbox } from "lucide-react";
import {
  useQueueAttributes,
  useReceiveMessages,
  useSendMessage,
  usePurgeQueue,
} from "./hooks";
import { useDeleteResource } from "@/hooks/useResource";
import { PageHeader, Card } from "@/components/layout/PageHeader";
import { ErrorState } from "@/components/data/ErrorState";
import { Skeleton } from "@/components/data/Skeleton";
import { ConfirmDeleteButton } from "@/components/data/ConfirmDeleteButton";
import { JsonViewer } from "@/components/data/JsonViewer";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Label, Textarea } from "@/components/ui/Input";
import { lastSegment } from "@/lib/format";

export function QueueDetailPage() {
  const { id = "" } = useParams();
  const queueUrl = decodeURIComponent(id);
  const navigate = useNavigate();
  const [body, setBody] = useState("");

  const attrs = useQueueAttributes(queueUrl);
  const messages = useReceiveMessages(queueUrl);
  const send = useSendMessage(queueUrl);
  const purge = usePurgeQueue(queueUrl);
  const del = useDeleteResource("sqs", "queues", {
    label: "Queue",
    onSuccess: () => navigate("/services/sqs/queues"),
  });

  const attrObj = (attrs.data?.Attributes ?? attrs.data ?? {}) as Record<
    string,
    unknown
  >;
  const visible = attrObj.ApproximateNumberOfMessages;

  const msgs = messages.data?.Messages ?? [];

  const sendMessage = () => {
    if (!body.trim()) return;
    send.mutate(body, { onSuccess: () => setBody("") });
  };

  const attributesTab = (
    <div className="space-y-3">
      {attrs.isLoading ? (
        <Skeleton className="h-32 w-full" />
      ) : attrs.isError ? (
        <ErrorState error={attrs.error} onRetry={() => attrs.refetch()} />
      ) : (
        <JsonViewer data={attrs.data} />
      )}
    </div>
  );

  const sendTab = (
    <div className="max-w-2xl space-y-3">
      <div>
        <Label htmlFor="msg-body">Message body</Label>
        <Textarea
          id="msg-body"
          rows={6}
          value={body}
          placeholder="Enter message body…"
          onChange={(e) => setBody(e.target.value)}
        />
      </div>
      <Button
        variant="primary"
        loading={send.isPending}
        disabled={!body.trim()}
        onClick={sendMessage}
      >
        <Send className="h-4 w-4" /> Send message
      </Button>
    </div>
  );

  const receiveTab = (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Button
          onClick={() => messages.refetch()}
          loading={messages.isFetching}
        >
          <RefreshCw className="h-4 w-4" /> Poll for messages
        </Button>
      </div>
      {messages.isError ? (
        <ErrorState error={messages.error} onRetry={() => messages.refetch()} />
      ) : msgs.length === 0 ? (
        <Card className="flex flex-col items-center py-10 text-center text-textMuted">
          <Inbox className="mb-2 h-7 w-7 text-textDisabled" />
          <p className="text-[13px]">
            No messages received. Click “Poll for messages”.
          </p>
        </Card>
      ) : (
        <div className="space-y-2">
          {msgs.map((m, i) => (
            <Card key={m.MessageId ?? i} className="p-3">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-mono text-[12px] text-textMuted">
                  {m.MessageId}
                </span>
              </div>
              <pre className="overflow-auto whitespace-pre-wrap rounded bg-surface2 p-2 font-mono text-[12.5px] text-text">
                {m.Body}
              </pre>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div>
      <PageHeader serviceId="sqs"
        icon={<MessageSquare className="h-6 w-6 text-textSecondary" />}
        title={lastSegment(queueUrl)}
        description="SQS queue"
        actions={
          <>
            <ConfirmDeleteButton
              label="Purge"
              variant="danger"
              title="Purge queue?"
              description="All messages currently in the queue will be deleted."
              loading={purge.isPending}
              onConfirm={() => purge.mutate()}
            />
            <ConfirmDeleteButton
              label="Delete queue"
              title="Delete queue?"
              description={<>Delete {lastSegment(queueUrl)}?</>}
              loading={del.isPending}
              onConfirm={() => del.mutate(queueUrl)}
            />
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat
          label="Messages available"
          value={visible !== undefined ? String(visible) : "—"}
        />
        <Stat
          label="In flight"
          value={String(attrObj.ApproximateNumberOfMessagesNotVisible ?? "—")}
        />
        <Stat
          label="Visibility timeout"
          value={String(attrObj.VisibilityTimeout ?? "—")}
        />
      </div>

      <Tabs
        items={[
          { value: "send", label: "Send message", content: sendTab },
          {
            value: "receive",
            label: (
              <span className="flex items-center gap-1">
                <Trash2 className="h-3.5 w-3.5" /> Receive
              </span>
            ),
            content: receiveTab,
          },
          {
            value: "attrs",
            label: "Attributes",
            content: attributesTab,
          },
        ]}
      />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded border border-border bg-surface p-3">
      <div className="text-[11px] uppercase tracking-wide text-textMuted">
        {label}
      </div>
      <div className="mt-1 text-[18px] font-light text-text">{value}</div>
    </div>
  );
}

export default QueueDetailPage;
