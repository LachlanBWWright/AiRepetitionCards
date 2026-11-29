import { MoreHorizontal } from "lucide-react";
import { Button } from "@recall/ui-web";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@recall/ui-web/components/dropdown-menu";
import type { ReviewCardProps } from "./ReviewCardProps";

type Props = {
  readonly card: ReviewCardProps["card"];
  readonly helpAction: ReviewCardProps["helpAction"];
  readonly flagged: boolean;
  readonly onFlag: ReviewCardProps["onFlag"];
  readonly onEdit: ReviewCardProps["onEdit"];
  readonly onDelete: ReviewCardProps["onDelete"];
  readonly disabled: boolean;
};
export function ReviewCardActions({
  card,
  helpAction,
  flagged,
  onFlag,
  onEdit,
  onDelete,
  disabled,
}: Props) {
  if (!card) return null;
  const flag = () => {
    onFlag?.(card);
  };
  const edit = () => {
    onEdit?.(card);
  };
  const remove = () => {
    onDelete?.(card);
  };
  return (
    <div className="ml-auto flex max-w-full flex-wrap items-center gap-2">
      {helpAction}
      {(onFlag || onEdit || onDelete) && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="secondary"
              size="icon-sm"
              disabled={disabled}
              aria-label="Card actions"
            >
              <MoreHorizontal className="size-4" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {onFlag && (
              <DropdownMenuCheckboxItem checked={flagged} onCheckedChange={flag}>
                Improve later
              </DropdownMenuCheckboxItem>
            )}
            {onEdit && <DropdownMenuItem onSelect={edit}>Edit card</DropdownMenuItem>}
            {onDelete && (
              <DropdownMenuItem variant="destructive" onSelect={remove}>
                Delete card
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
