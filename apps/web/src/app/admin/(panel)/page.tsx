'use client';

import { RESOURCES, Role } from '@asunt/contracts';
import Link from 'next/link';
import { useSession } from '@/components/admin/admin-shell';

export default function Dashboard() {
  const user = useSession();
  return (
    <>
      <h1 className="title-lg">Hola, {user.name.split(' ')[0]}</h1>
      <p className="lead mt-2 mb-8">¿Qué querés actualizar?</p>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {[...RESOURCES.filter((r) => !r.adminOnly || user.role === Role.Admin), { name: 'messages', label: 'Mensajes', description: 'Consultas del formulario de contacto.' }, { name: 'media', label: 'Archivos', description: 'Imágenes y documentos subidos.' }].map((resource) => (
          <li key={resource.name}><Link href={`/admin/${resource.name}`} className="block h-full rounded-[3px] bg-white p-6 transition-colors hover:bg-azul hover:text-white"><span className="block title-sm">{resource.label}</span>{resource.description}</Link></li>
        ))}
      </ul>
    </>
  );
}
