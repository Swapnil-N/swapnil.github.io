'use client';

import { useCallback, useEffect, useState } from 'react';
import { getFamilyTree, SignInRequired } from '@/lib/family-api';
import type { FamilyTree as Tree } from '@/types/family';
import FamilyTreeView from './FamilyTreeView';
import ManagePanel from './ManagePanel';
import Alert from './ui/Alert';

export default function FamilyTree() {
  const [tree, setTree] = useState<Tree | null>(null);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  const load = useCallback(
    () =>
      getFamilyTree().then(
        (next) => {
          setTree(next);
          setVersion((v) => v + 1);
          setError(null);
        },
        (e: Error) => setError(e),
      ),
    [],
  );

  useEffect(() => {
    load();
  }, [load]);

  if (!tree) {
    if (!error) return <p className="px-6 py-20 text-center text-muted">Loading…</p>;
    return (
      <p role="alert" className="px-6 py-20 text-center text-muted">
        {error instanceof SignInRequired
          ? 'This page is private. Reload to sign in.'
          : error.message}
      </p>
    );
  }

  return (
    <>
      {error && (
        <div className="max-w-7xl mx-auto px-6 pb-4">
          <Alert tone="warning">
            Your change was saved, but the page couldn&apos;t refresh. Reload to see it.
          </Alert>
        </div>
      )}
      <div className="h-[calc(100vh-200px)] w-full">
        {/* Keyed so the layout is rebuilt after every edit. */}
        <FamilyTreeView key={version} people={tree.people} relationships={tree.relationships} />
      </div>
      {tree.canEdit && (
        <ManagePanel people={tree.people} relationships={tree.relationships} onChange={load} />
      )}
    </>
  );
}
