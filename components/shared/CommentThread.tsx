"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Activity } from "lucide-react";
import { cn, getInitials, formatDateTime } from "@/lib/utils";
import type { Comment } from "@/types/permit";

interface CommentThreadProps {
    comments: Comment[];
    onAddComment: (content: string) => Promise<void>;
}

export function CommentThread({ comments, onAddComment }: CommentThreadProps) {
    const [content, setContent] = useState("");
    const [sending, setSending] = useState(false);

    const handleSubmit = async () => {
        if (!content.trim()) return;
        setSending(true);
        try {
            await onAddComment(content.trim());
            setContent("");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="flex flex-col h-full">
            {/* Comments list */}
            <div className="flex-1 space-y-4 overflow-y-auto max-h-[400px] pr-2">
                {comments.length === 0 && (
                    <div className="text-center py-12">
                        <Activity className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-sm text-slate-400">No activity yet</p>
                        <p className="text-xs text-slate-300 mt-1">
                            Post a comment to start the thread
                        </p>
                    </div>
                )}

                {comments.map((comment) => (
                    <div
                        key={comment.id}
                        className={cn(
                            "flex gap-3",
                            comment.isSystem && "justify-center"
                        )}
                    >
                        {comment.isSystem ? (
                            <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-50 px-3 py-1.5 rounded-full">
                                <Activity className="h-3 w-3" />
                                <span>{comment.content}</span>
                                <span>· {formatDateTime(comment.timestamp)}</span>
                            </div>
                        ) : (
                            <>
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
                                    {getInitials(comment.author)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-sm font-medium text-slate-900">
                                            {comment.author}
                                        </span>
                                        <span className="text-xs text-slate-400">
                                            {formatDateTime(comment.timestamp)}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                                        {comment.content}
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                ))}
            </div>

            {/* Comment input */}
            <div className="border-t border-slate-100 pt-4 mt-4">
                <div className="flex gap-3">
                    <Textarea
                        placeholder="Write a comment..."
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit();
                            }
                        }}
                        className="min-h-[80px] resize-none bg-slate-50 border-slate-200 focus-visible:ring-blue-500"
                        rows={2}
                    />
                </div>
                <div className="flex justify-end mt-2">
                    <Button
                        onClick={handleSubmit}
                        disabled={!content.trim() || sending}
                        size="sm"
                        className="bg-blue-700 hover:bg-blue-800 text-white"
                    >
                        <Send className="h-3.5 w-3.5 mr-1.5" />
                        {sending ? "Posting..." : "Post Comment"}
                    </Button>
                </div>
            </div>
        </div>
    );
}
