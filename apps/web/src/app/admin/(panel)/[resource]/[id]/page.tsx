'use client';

import { findResource } from '@asunt/contracts';
import { notFound, useParams } from 'next/navigation';
import { ResourceForm } from '@/components/admin/resource-form';

export default function EditPage() {
  const { resource, id } = useParams<{ resource: string; id: string }>();
  const definition = findResource(resource);
  if (!definition) notFound();
  return <ResourceForm key={id} resource={definition} id={id === 'nuevo' ? null : id} />;
}
