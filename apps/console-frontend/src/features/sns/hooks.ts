import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/apiClient";

export function useTopicAttributes(topicArn: string | undefined) {
  return useQuery<Record<string, unknown>>({
    queryKey: ["sns-attrs", topicArn],
    queryFn: () =>
      api.get<Record<string, unknown>>(
        `/sns/topics/${encodeURIComponent(topicArn ?? "")}`,
      ),
    enabled: Boolean(topicArn),
  });
}

export function usePublish(topicArn: string) {
  return useMutation({
    mutationFn: ({ message, subject }: { message: string; subject?: string }) =>
      api.post(`/sns/topics/publish`, {
        TopicArn: topicArn,
        Message: message,
        Subject: subject || undefined,
      }),
    onSuccess: () => toast.success("Message published"),
    onError: (e) =>
      toast.error(e instanceof Error ? e.message : "Publish failed"),
  });
}
