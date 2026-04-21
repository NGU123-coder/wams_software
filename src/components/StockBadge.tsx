import { Badge } from "@/components/ui/badge";

export function StockBadge({ qty, reorder }: { qty: number; reorder: number }) {
  if (qty <= 0) return <Badge variant="destructive" className="font-mono">OUT</Badge>;
  if (qty <= reorder) return <Badge className="bg-warning text-warning-foreground font-mono">LOW</Badge>;
  return <Badge variant="secondary" className="font-mono">OK</Badge>;
}
