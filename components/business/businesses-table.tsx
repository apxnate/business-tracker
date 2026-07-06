"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deleteBusiness, renameBusiness } from "@/lib/business/actions";
import { BUSINESS_TYPE_LABELS } from "@/lib/business/constants";
import type { Business } from "@/lib/db/schema";

export function BusinessesTable({ businesses }: { businesses: Business[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Created</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {businesses.map((business) => (
          <BusinessRow
            key={business.id}
            business={business}
            canDelete={businesses.length > 1}
          />
        ))}
      </TableBody>
    </Table>
  );
}

function BusinessRow({
  business,
  canDelete,
}: {
  business: Business;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [name, setName] = useState(business.name);

  function handleRename() {
    startTransition(async () => {
      try {
        await renameBusiness(business.id, name);
        setRenameOpen(false);
        router.refresh();
        toast.success("Business renamed.");
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Couldn't rename business."
        );
      }
    });
  }

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteBusiness(business.id);
        setDeleteOpen(false);
        router.refresh();
        toast.success("Business deleted.");
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Couldn't delete business."
        );
      }
    });
  }

  return (
    <TableRow>
      <TableCell className="font-medium">{business.name}</TableCell>
      <TableCell className="text-muted-foreground">
        {BUSINESS_TYPE_LABELS[business.type]}
      </TableCell>
      <TableCell className="text-muted-foreground">
        {new Intl.DateTimeFormat("en-PH", { dateStyle: "medium" }).format(
          new Date(business.createdAt)
        )}
      </TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                Rename
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Rename business</DialogTitle>
                <DialogDescription>
                  Update the name shown across the app.
                </DialogDescription>
              </DialogHeader>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={120}
              />
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button
                  onClick={handleRename}
                  disabled={isPending || !name.trim()}
                >
                  Save
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                disabled={!canDelete}
                title={
                  canDelete
                    ? undefined
                    : "You need at least one business."
                }
              >
                Delete
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete {business.name}?</DialogTitle>
                <DialogDescription>
                  This permanently deletes the business and all of its
                  categories, transactions, products, customers, and
                  invoices. This can&apos;t be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isPending}
                >
                  Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </TableCell>
    </TableRow>
  );
}
