import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import EditEventForm from "@/components/EditEventForm";

export const dynamic = "force-dynamic";

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const eventId = Number(id);

  if (isNaN(eventId)) {
    notFound();
  }

  const result = await db.execute({
    sql: "SELECT * FROM barter_event WHERE barter_event_id = ? LIMIT 1",
    args: [eventId],
  });

  if (result.rows.length === 0) {
    notFound();
  }

  const event = {
    barter_event_id: Number(result.rows[0].barter_event_id),
    location: result.rows[0].location as string,
    event_date: result.rows[0].event_date as string,
    status: result.rows[0].status as string,
  };

  return (
    <div className="flex flex-col min-h-screen bg-neutral-900 text-neutral-100 font-sans pb-10">
      {/* Cabecera */}
      <header className="sticky top-0 bg-neutral-950/80 backdrop-blur-md border-b border-neutral-800 px-6 py-4 flex items-center gap-4 z-10">
        <Link
          href="/admin"
          className="p-2 hover:bg-neutral-800 rounded-xl text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-base font-bold text-white">Editar Evento</h1>
          <p className="text-[10px] text-neutral-500">Modificar Campaña de Trueque</p>
        </div>
      </header>

      {/* Formulario */}
      <div className="px-6 pt-6 max-w-sm mx-auto w-full">
        <EditEventForm event={event} />
      </div>
    </div>
  );
}
