import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/apiClient";

export interface SqsMessage {
  MessageId?: string;
  Body?: string;
  ReceiptHandle?: string;
  [key: string]: unknown;
}

export function useQueueAttributes(queueUrl: string | undefined) {
  return useQuery<Record<string, unknown>>({
    queryKey: ["sqs-attrs", queueUrl],
    queryFn: () =>
      api.get<Record<string, unknown>>(
        `/sqs/queues/${encodeURIComponent(queueUrl ?? "")}`,
      ),
    enabled: Boolean(queueUrl),
  });
}

export function useReceiveMessages(queueUrl: string | undefined) {
  return useQuery<{ Messages?: SqsMessage[] }>({
    queryKey: ["sqs-messages", queueUrl],
    queryFn: () =>
      api.get<{ Messages?: SqsMessage[] }>(`/sqs/queues/messages`, {
        queueUrl,
      }),
    enabled: Boolean(queueUrl),
    refetchOnWindowFocus: false,
  });
}

export function useSendMessage(queueUrl: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) =>
      api.post(`/sqs/queues/messages`, {
        QueueUrl: queueUrl,
        MessageBody: body,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sqs-messages", queueUrl] });
      qc.invalidateQueries({ queryKey: ["sqs-attrs", queueUrl] });
      toast.success("Message sent");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Send failed"),
  });
}

export function usePurgeQueue(queueUrl: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      api.post(`/sqs/queues/purge`, { QueueUrl: queueUrl }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sqs-messages", queueUrl] });
      qc.invalidateQueries({ queryKey: ["sqs-attrs", queueUrl] });
      toast.success("Queue purged");
    },
    onError: (e) =>
      toast.error(e instanceof Error ? e.message : "Purge failed"),
  });
}
