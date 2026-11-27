import { type ReactNode, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type FlowNodeDialogProps = {
  trigger: ReactNode;
  title: string;
  children: ReactNode;
  className?: string;
};

export function FlowNodeDialog({
  trigger,
  title,
  children,
  className,
}: FlowNodeDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="nodrag cursor-pointer" onClick={() => setOpen(true)}>
        {trigger}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className={cn("flex h-[90vh] min-w-[60vw] flex-col", className)}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>

          {children}
        </DialogContent>
      </Dialog>
    </>
  );
}
