'use client';

import { findResource } from '@asunt/contracts';
import { notFound, useParams } from 'next/navigation';
import { ResourceList } from '@/components/admin/resource-list';

export default function ResourcePage() {
  const { resource } = useParams<{ resource: string }>();
  const definition = findResource(resource);
  if (!definition) notFound();
  return <ResourceList key={resource} resource={definition} />;
}
