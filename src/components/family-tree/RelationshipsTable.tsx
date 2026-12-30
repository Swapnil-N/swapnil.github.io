'use client';

import { useState } from 'react';
import Button from './ui/Button';
import Select from './ui/Select';
import Modal from './ui/Modal';
import Alert from './ui/Alert';
import ConfirmDialog from './ui/ConfirmDialog';
import { Table, THead, TBody, TR, TH, TD } from './ui/Table';
import EmptyState from './ui/EmptyState';
import { createRelationship, deleteRelationship } from '@/lib/family-api';
import {
  RELATIONSHIP_TYPES,
  type Person,
  type Relationship,
  type RelationshipInput,
} from '@/types/family';
import { fullName } from './PersonAvatar';
import { useMutation } from './useMutation';

const empty: RelationshipInput = {
  person_id: '',
  related_person_id: '',
  relationship_type: 'parent',
};

export default function RelationshipsTable({
  relationships,
  people,
  onChange,
}: {
  relationships: Relationship[];
  people: Person[];
  onChange: () => Promise<void>;
}) {
  const { pending, error, setError, run } = useMutation(onChange);
  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Relationship | null>(null);
  const [form, setForm] = useState<RelationshipInput>(empty);

  const peopleMap = new Map(people.map((p) => [p.id, fullName(p)]));

  function openCreate() {
    setForm({ ...empty, person_id: people[0]?.id ?? '', related_person_id: people[1]?.id ?? '' });
    setOpen(true);
    setError(null);
  }

  function submit() {
    run(
      () => createRelationship(form),
      () => setOpen(false),
    );
  }

  function handleDelete() {
    if (!confirmDelete) return;
    const { id } = confirmDelete;
    setConfirmDelete(null);
    run(
      () => deleteRelationship(id),
      () => {},
    );
  }

  return (
    <>
      {error && !open && (
        <div className="mb-4">
          <Alert tone="error">{error}</Alert>
        </div>
      )}
      <div className="mb-4 flex justify-end">
        <Button onClick={openCreate} disabled={pending || people.length < 2}>
          + New relationship
        </Button>
      </div>
      {relationships.length === 0 ? (
        <EmptyState
          title="No relationships yet"
          description="Add at least two people first, then connect them."
        />
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Person</TH>
              <TH>Type</TH>
              <TH>Related to</TH>
              <TH className="text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {relationships.map((r) => (
              <TR key={r.id}>
                <TD className="font-medium text-foreground">
                  {peopleMap.get(r.person_id) ?? r.person_id}
                </TD>
                <TD className="text-muted">{r.relationship_type} of</TD>
                <TD className="text-foreground">
                  {peopleMap.get(r.related_person_id) ?? r.related_person_id}
                </TD>
                <TD className="text-right">
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => setConfirmDelete(r)}
                    disabled={pending}
                  >
                    Delete
                  </Button>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        busy={pending}
        title="Add relationship"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)} disabled={pending}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={pending}>
              {pending ? 'Saving…' : 'Save'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {error && <Alert tone="error">{error}</Alert>}
          <Select
            label="Person"
            value={form.person_id}
            onChange={(e) => setForm({ ...form, person_id: e.target.value })}
          >
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {fullName(p)}
              </option>
            ))}
          </Select>
          <Select
            label="Is the"
            value={form.relationship_type}
            onChange={(e) =>
              setForm({
                ...form,
                relationship_type: e.target.value as RelationshipInput['relationship_type'],
              })
            }
          >
            {RELATIONSHIP_TYPES.map((t) => (
              <option key={t} value={t}>
                {t} of
              </option>
            ))}
          </Select>
          <Select
            label="Related person"
            value={form.related_person_id}
            onChange={(e) => setForm({ ...form, related_person_id: e.target.value })}
          >
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {fullName(p)}
              </option>
            ))}
          </Select>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmDelete !== null}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Delete relationship"
        message="Remove this relationship? This won't delete either person."
        confirmLabel="Delete"
        destructive
      />
    </>
  );
}
