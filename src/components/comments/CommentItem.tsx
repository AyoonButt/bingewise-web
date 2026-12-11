"use client";

import { formatDate } from "@/lib/utils";
import { userAvatarUrl } from "@/lib/avatar";
import { DELETED_COMMENT_TEXT, isDeletedComment } from "@/types/comment";
import type { CommentDto } from "@/types/comment";
import Image from "next/image";

interface CommentItemProps {
  comment: CommentDto;
  replyCount?: number;
  onDelete: (commentId: number) => void;
}

export function CommentItem({ comment, replyCount = 0, onDelete }: CommentItemProps) {
  if (isDeletedComment(comment) && replyCount === 0) return null;
  if (isDeletedComment(comment)) {
    return (
      <div className="space-y-2 py-3 border-b border-border last:border-0">
        <p className="text-sm pl-10 italic text-muted-foreground">
          {DELETED_COMMENT_TEXT}
        </p>
        {replyCount > 0 && (
          <div className="flex items-center gap-4 pl-10">
            <span className="text-xs text-primary hover:underline font-medium">
              {replyCount} {replyCount === 1 ? "reply" : "replies"}
            </span>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="space-y-2 py-3 border-b border-border last:border-0">
      <div className="flex items-center gap-2">
        <Image
          src={userAvatarUrl(comment.userId, 64)}
          alt={comment.username}
          width={32}
          height={32}
          className="rounded-full"
        />
        <div>
          <p className="text-sm font-medium">{comment.username}</p>
          <p className="text-xs text-muted-foreground">
            {comment.timestamp ? formatDate(new Date(comment.timestamp).toISOString()) : ""}
          </p>
        </div>
      </div>
      <p className="text-sm pl-10">{comment.content}</p>
      <div className="flex items-center gap-4 pl-10">
        {replyCount > 0 && (
          <button className="text-xs text-primary hover:underline font-medium">
            {replyCount} {replyCount === 1 ? "reply" : "replies"}
          </button>
        )}
      </div>
    </div>
  );
}
