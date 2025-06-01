//@ts-nocheck
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

type FeedbackType = "incorrect" | "incomplete" | "irrelevant" | "other" | "";

interface FeedbackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (type: FeedbackType, comment: string, messageId?: number) => Promise<void>;
  messageId?: number;
  messageContent?: string;
}

const FeedbackDialog: React.FC<FeedbackDialogProps> = ({
  open,
  onOpenChange,
  onSubmit,
  messageId,
  messageContent
}) => {
  const [feedbackType, setFeedbackType] = useState<FeedbackType>("");
  const [feedbackText, setFeedbackText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit(feedbackType, feedbackText, messageId);
      // Reset form after successful submission
      setFeedbackType("");
      setFeedbackText("");
    } catch (error) {
      console.error("Error submitting feedback:", error);
    } finally {
      setIsSubmitting(false);
      onOpenChange(false);
    }
  };

  const handleSkip = async () => {
    setIsSubmitting(true);
    try {
      // Submit with empty feedback type and text, but include message ID
      await onSubmit("", "", messageId);
      setFeedbackType("");
      setFeedbackText("");
    } catch (error) {
      console.error("Error submitting skip feedback:", error);
    } finally {
      setIsSubmitting(false);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>What was wrong with this response?</DialogTitle>
          <DialogDescription>
            Your feedback helps us improve our AI responses.
          </DialogDescription>
        </DialogHeader>

        {messageContent && (
          <div className="mt-2 p-3 bg-gray-100 rounded-md text-sm max-h-24 overflow-y-auto">
            <span className="text-gray-500 font-medium">Response:</span>
            <p className="line-clamp-3">{messageContent}</p>
          </div>
        )}

        <div className="space-y-4 py-2">
          <RadioGroup
            value={feedbackType}
            onValueChange={(value) => setFeedbackType(value as FeedbackType)}
            className="space-y-2"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="incorrect" id="incorrect" />
              <Label htmlFor="incorrect">Incorrect Information</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="incomplete" id="incomplete" />
              <Label htmlFor="incomplete">Incomplete Answer</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="irrelevant" id="irrelevant" />
              <Label htmlFor="irrelevant">Not Relevant to My Question</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="other" id="other" />
              <Label htmlFor="other">Other Issue</Label>
            </div>
          </RadioGroup>

          <div className="space-y-2">
            <Label htmlFor="feedback">Additional Comments (optional)</Label>
            <Textarea
              id="feedback"
              placeholder="Tell us more about what was wrong..."
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              rows={4}
            />
          </div>
        </div>

        <DialogFooter className="flex justify-between sm:justify-between">
          <Button 
            variant="outline" 
            onClick={handleSkip}
            disabled={isSubmitting}
          >
            Skip Feedback
          </Button>
          <div className="flex gap-2">
            <Button 
              variant="ghost" 
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              onClick={handleSubmit} 
              disabled={!feedbackType || isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> 
                  Submitting
                </>
              ) : (
                "Submit Feedback"
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default FeedbackDialog;